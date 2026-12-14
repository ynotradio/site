<?php

namespace YNotRadio\Tests\Lib;

use YNotRadio\Tests\TestCase;
use YNotRadio\Lib\Fragment;

require_once __DIR__ . '/../../lib/Fragment.php';

class FragmentTest extends TestCase
{
    private const ENV = ['FRAGMENT_BASE_URL' => 'http://fragments.test/'];

    /** @var string[] */
    private array $requested = [];

    protected function tearDown(): void
    {
        Fragment::setFetcher(null);
        parent::tearDown();
    }

    private function respond(int $status, string $body): void
    {
        Fragment::setFetcher(function (string $url) use ($status, $body): array {
            $this->requested[] = $url;
            return [$status, $body];
        });
    }

    private function render(array $env, string $name = 'concerts'): string
    {
        ob_start();
        Fragment::render($name, $env, function () {
            echo 'LEGACY';
        });
        return (string) ob_get_clean();
    }

    public function testDisabledWithoutBaseUrlRendersLegacyWithoutFetching(): void
    {
        $this->respond(200, 'NEW');
        $this->assertSame('LEGACY', $this->render([]));
        $this->assertSame([], $this->requested);
    }

    public function testServerModeInlinesTheFragment(): void
    {
        $this->respond(200, '<h1>Concerts</h1>');
        $this->assertSame('<h1>Concerts</h1>', $this->render(self::ENV));
        $this->assertSame(['http://fragments.test/fragments/concerts'], $this->requested);
    }

    public function testFallsBackToLegacyWhenTheRendererFails(): void
    {
        $this->respond(0, '');
        $this->assertSame('LEGACY', $this->render(self::ENV));

        $this->respond(500, 'error page');
        $this->assertSame('LEGACY', $this->render(self::ENV));
    }

    public function testUnknownFragmentsAreNeverFetched(): void
    {
        $this->respond(200, 'NEW');
        $this->assertSame('LEGACY', $this->render(self::ENV, '../admin'));
        $this->assertNull(Fragment::fetch('../admin', self::ENV));
        $this->assertSame([], $this->requested);
    }

    public function testUrlAddsSuffixAndQuery(): void
    {
        $env = self::ENV + ['FRAGMENT_PATH_SUFFIX' => '.html'];
        $this->assertSame(
            'http://fragments.test/fragments/concerts.html?page=2',
            Fragment::url('concerts', $env, ['page' => 2])
        );
    }

    public function testClientModeEmitsAnHtmxPlaceholderThroughTheProxy(): void
    {
        $this->respond(200, 'NEW');
        $html = $this->render(self::ENV + ['FRAGMENT_MODE' => 'client']);

        $this->assertStringContainsString('hx-get="/fragment.php?name=concerts"', $html);
        $this->assertStringContainsString('src="http://fragments.test/js/htmx.min.js"', $html);
        $this->assertStringNotContainsString('LEGACY', $html);
        $this->assertSame([], $this->requested, 'client mode must not fetch server-side');
    }
}
