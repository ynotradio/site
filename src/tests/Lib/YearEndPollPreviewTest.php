<?php

namespace YNotRadio\Tests\Lib;

use YNotRadio\Tests\TestCase;
use YNotRadio\Lib\YearEndPollPreview;

require_once __DIR__ . '/../../lib/YearEndPollPreview.php';

class YearEndPollPreviewTest extends TestCase
{
    private const SECRET = 'shared-secret';
    private const NOW = 1800000000;

    private array $session = [];

    private function visit(?string $preview, string $secret = self::SECRET, int $now = self::NOW): bool
    {
        $query = $preview === null ? [] : ['preview' => $preview];
        return YearEndPollPreview::isOn($this->session, $query, $secret, $now);
    }

    public function testMatchesTheLinkPayloadSigns(): void
    {
        // Same inputs as payload/src/features/yep-preview/yepPreviewUrl.test.ts
        $this->assertSame(
            '1800003600.92fa90ab6ec07ba6bf7da909eee7064991dba43ffb53e08fcfb6f0260125b323',
            YearEndPollPreview::sign(1800003600, self::SECRET)
        );
    }

    public function testValidLinkTurnsPreviewOnUntilItExpires(): void
    {
        $this->assertTrue($this->visit(YearEndPollPreview::sign(self::NOW + 3600, self::SECRET)));
        $this->assertTrue($this->visit(null, self::SECRET, self::NOW + 3599));
        $this->assertFalse($this->visit(null, self::SECRET, self::NOW + 3600));
    }

    public function testZeroTurnsPreviewOff(): void
    {
        $this->visit(YearEndPollPreview::sign(self::NOW + 3600, self::SECRET));
        $this->assertFalse($this->visit('0'));
        $this->assertFalse($this->visit(null));
    }

    public function testRejectsForgedExpiredOrUnsignedLinks(): void
    {
        $this->assertFalse($this->visit('1'));
        $this->assertFalse($this->visit(YearEndPollPreview::sign(self::NOW + 3600, 'wrong-secret')));
        $this->assertFalse($this->visit(YearEndPollPreview::sign(self::NOW - 1, self::SECRET)));
        $this->assertFalse($this->visit(YearEndPollPreview::sign(self::NOW + 3600, ''), ''));
        $this->assertSame([], $this->session);
    }
}
