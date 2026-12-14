<?php

namespace YNotRadio\Tests\Models;

use YNotRadio\Tests\TestCase;
use YNotRadio\Models\Implementations\PostgresTop11;
use PDO;
use PDOStatement;

/**
 * Tests for PostgresTop11 -- the adapter behind top11.php.
 *
 * Covers the read/write paths top11.php and _top11_save.php call.
 */
class PostgresTop11Test extends TestCase
{
    private PostgresTop11 $top11;
    private PDO $mockDb;

    protected function setUp(): void
    {
        parent::setUp();
        $this->mockDb = $this->createMock(PDO::class);
        $this->top11 = new PostgresTop11($this->mockDb);
    }

    private function lexical(string $text): string
    {
        return json_encode([
            'root' => [
                'children' => [
                    [
                        'type' => 'paragraph',
                        'children' => [['type' => 'text', 'text' => $text]],
                    ],
                ],
            ],
        ]);
    }

    private function stubActiveContest(int $contestId): PDOStatement
    {
        $contestStmt = $this->createMock(PDOStatement::class);
        $contestStmt->method('execute')->willReturn(true);
        $contestStmt->method('fetch')->willReturn(['id' => $contestId]);
        return $contestStmt;
    }

    public function testGetMessageRendersLexicalToHtml(): void
    {
        $contestStmt = $this->stubActiveContest(1);

        $messageStmt = $this->createMock(PDOStatement::class);
        $messageStmt->method('execute')->willReturn(true);
        $messageStmt->method('fetch')->willReturn([
            'message_snapshot_headline' => 'Top 11 @ 11 for June 25, 2026',
            'message_snapshot_body' => $this->lexical('Vote for your favorites'),
        ]);

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls($contestStmt, $messageStmt);

        $result = $this->top11->getMessage();

        $this->assertStringContainsString('Vote for your favorites', $result['message']);
    }

    public function testActiveContestNeverPicksADraft(): void
    {
        $contestSql = null;
        $noContestStmt = $this->createMock(PDOStatement::class);
        $noContestStmt->method('execute')->willReturn(true);
        $noContestStmt->method('fetch')->willReturn(false);
        $this->mockDb->method('prepare')->willReturnCallback(function (string $sql) use (&$contestSql, $noContestStmt) {
            $contestSql ??= $sql;
            return $noContestStmt;
        });

        $this->assertSame([], $this->top11->getAll());
        $this->assertStringContainsString("WHERE status <> 'draft'", $contestSql);
    }

    public function testGetMessageReturnsEmptyWhenNoActiveContest(): void
    {
        $noContestStmt = $this->createMock(PDOStatement::class);
        $noContestStmt->method('execute')->willReturn(true);
        $noContestStmt->method('fetch')->willReturn(false);
        $this->mockDb->method('prepare')->willReturn($noContestStmt);

        $result = $this->top11->getMessage();

        $this->assertSame('', $result['message']);
    }

    public function testGetStatusReturnsOpenWhenContestIsOpen(): void
    {
        $contestStmt = $this->stubActiveContest(1);
        $statusStmt = $this->createMock(PDOStatement::class);
        $statusStmt->method('execute')->willReturn(true);
        $statusStmt->method('fetch')->willReturn(['status' => 'open']);

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls($contestStmt, $statusStmt);

        $this->assertSame('open', $this->top11->getStatus());
    }

    public function testGetStatusReturnsClosedWhenContestIsNotOpen(): void
    {
        $contestStmt = $this->stubActiveContest(1);
        $statusStmt = $this->createMock(PDOStatement::class);
        $statusStmt->method('execute')->willReturn(true);
        $statusStmt->method('fetch')->willReturn(['status' => 'closed']);

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls($contestStmt, $statusStmt);

        $this->assertSame('closed', $this->top11->getStatus());
    }

    public function testGetAllFormatsWeekOfWithoutAWeekdayToMatchLegacyMysql(): void
    {
        // SqlTop11::getAll() returns legacy MySQL's placement-99 row verbatim
        // (e.g. "July 2, 2026", no weekday) -- PostgresTop11 must match that
        // exact string shape since top11.php renders it directly into the
        // "Top 11 @ 11 for {this}" heading.
        $contestStmt = $this->stubActiveContest(1);

        $entriesStmt = $this->createMock(PDOStatement::class);
        $entriesStmt->method('execute')->willReturn(true);
        $entriesStmt->method('fetch')->willReturn(false);

        $weekOfStmt = $this->createMock(PDOStatement::class);
        $weekOfStmt->method('execute')->willReturn(true);
        $weekOfStmt->method('fetch')->willReturn(['week_of' => '2026-07-09', 'status' => 'open']);

        $priorStmt = $this->createMock(PDOStatement::class);
        $priorStmt->method('execute')->willReturn(true);
        $priorStmt->method('fetch')->willReturn(['week_of' => '2026-07-02']);

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls($contestStmt, $entriesStmt, $weekOfStmt, $priorStmt);

        $entries = $this->top11->getAll();

        // Entries are the previous contest's results, so the heading is that contest's week_of.
        $titleRow = array_values(array_filter($entries, fn ($e) => $e['placement'] === 99))[0];
        $this->assertSame('July 2, 2026', $titleRow['artist']);
    }

    public function testGetAllLabelsTiedSongsWithT(): void
    {
        $contestStmt = $this->stubActiveContest(20);

        $rows = array_map(
            fn (int $rank) => ['display_order' => $rank, 'artist_name' => "Artist $rank", 'song_title' => 'Song', 'weekly_note' => null],
            [1, 2, 2, 4, 5, 5, 5, 8]
        );
        $entriesSql = null;
        $entriesStmt = $this->createMock(PDOStatement::class);
        $entriesStmt->method('execute')->willReturn(true);
        $entriesStmt->method('fetch')->willReturnOnConsecutiveCalls(...[...$rows, false]);

        $weekOfStmt = $this->createMock(PDOStatement::class);
        $weekOfStmt->method('execute')->willReturn(true);
        $weekOfStmt->method('fetch')->willReturn(['week_of' => '2026-12-10', 'status' => 'closed']);

        $priorStmt = $this->createMock(PDOStatement::class);
        $priorStmt->method('execute')->willReturn(true);
        $priorStmt->method('fetch')->willReturn(['week_of' => '2026-12-03']);

        $statements = [$contestStmt, $entriesStmt, $weekOfStmt, $priorStmt];
        $this->mockDb->method('prepare')->willReturnCallback(function (string $sql) use (&$statements, &$entriesSql) {
            if (count($statements) === 3) {
                $entriesSql = $sql;
            }
            return array_shift($statements);
        });

        $songs = array_values(array_filter($this->top11->getAll(), fn ($e) => is_string($e['placement'])));

        $this->assertStringContainsString('e.display_order', $entriesSql);
        $this->assertSame(['1', 'T-2', 'T-2', '4', 'T-5', 'T-5', 'T-5', '8'], array_column($songs, 'placement'));
    }

    public function testGetAllHeadingSkipsDraftContestsForSkippedWeeks(): void
    {
        $contestStmt = $this->stubActiveContest(17);

        $entriesStmt = $this->createMock(PDOStatement::class);
        $entriesStmt->method('execute')->willReturn(true);
        $entriesStmt->method('fetch')->willReturn(false);

        $weekOfStmt = $this->createMock(PDOStatement::class);
        $weekOfStmt->method('execute')->willReturn(true);
        $weekOfStmt->method('fetch')->willReturn(['week_of' => '2026-12-03', 'status' => 'open']);

        $priorStmt = $this->createMock(PDOStatement::class);
        $priorStmt->method('execute')->willReturn(true);
        $priorStmt->method('fetch')->willReturn(['week_of' => '2026-11-19']);

        $priorSql = null;
        $statements = [$contestStmt, $entriesStmt, $weekOfStmt, $priorStmt];
        $this->mockDb->method('prepare')->willReturnCallback(function (string $sql) use (&$statements, &$priorSql) {
            $stmt = array_shift($statements);
            if ($stmt !== null && empty($statements)) {
                $priorSql = $sql;
            }
            return $stmt;
        });

        $titleRow = array_values(array_filter($this->top11->getAll(), fn ($e) => $e['placement'] === 99))[0];

        $this->assertStringContainsString("status <> 'draft'", $priorSql);
        $this->assertSame('November 19, 2026', $titleRow['artist']);
    }

    public function testGetAllFallsBackToOwnWeekOfWhenNoPriorContestExists(): void
    {
        $contestStmt = $this->stubActiveContest(1);

        $entriesStmt = $this->createMock(PDOStatement::class);
        $entriesStmt->method('execute')->willReturn(true);
        $entriesStmt->method('fetch')->willReturn(false);

        $weekOfStmt = $this->createMock(PDOStatement::class);
        $weekOfStmt->method('execute')->willReturn(true);
        $weekOfStmt->method('fetch')->willReturn(['week_of' => '2026-07-09', 'status' => 'open']);

        $priorStmt = $this->createMock(PDOStatement::class);
        $priorStmt->method('execute')->willReturn(true);
        $priorStmt->method('fetch')->willReturn(false);

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls($contestStmt, $entriesStmt, $weekOfStmt, $priorStmt);

        $titleRow = array_values(array_filter($this->top11->getAll(), fn ($e) => $e['placement'] === 99))[0];
        $this->assertSame('July 9, 2026', $titleRow['artist']);
    }

    public function testGetAllHeadingUsesResultsWeekOfWhenSet(): void
    {
        $contestStmt = $this->stubActiveContest(22);

        $entriesStmt = $this->createMock(PDOStatement::class);
        $entriesStmt->method('execute')->willReturn(true);
        $entriesStmt->method('fetch')->willReturn(false);

        $weekOfStmt = $this->createMock(PDOStatement::class);
        $weekOfStmt->method('execute')->willReturn(true);
        $weekOfStmt->method('fetch')->willReturn([
            'week_of' => '2026-12-24 12:00:00+00',
            'status' => 'published',
            'results_week_of' => '2026-12-10T12:00:00+00:00',
        ]);

        $this->mockDb->expects($this->exactly(3))->method('prepare')
            ->willReturnOnConsecutiveCalls($contestStmt, $entriesStmt, $weekOfStmt);

        $titleRow = array_values(array_filter($this->top11->getAll(), fn ($e) => $e['placement'] === 99))[0];
        $this->assertSame('December 10, 2026', $titleRow['artist']);
    }

    public function testGetAllSongsReturnsNomineePoolNotEntries(): void
    {
        $contestStmt = $this->stubActiveContest(1);
        $nomineesStmt = $this->createMock(PDOStatement::class);
        $nomineesStmt->method('execute')->willReturn(true);
        $nomineesStmt->method('fetch')->willReturnOnConsecutiveCalls(
            ['id' => 10, 'song' => 'Chance To Bleed', 'artist' => 'Kurt Vile'],
            ['id' => 20, 'song' => 'Sun Has Set', 'artist' => 'beabadoobee'],
            false,
        );

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls($contestStmt, $nomineesStmt);

        $songs = $this->top11->getAllSongs();

        $this->assertCount(2, $songs);
        $this->assertSame(['id' => 20, 'song' => 'Sun Has Set', 'artist' => 'beabadoobee'], $songs[0]);
        $this->assertSame(['id' => 10, 'song' => 'Chance To Bleed', 'artist' => 'Kurt Vile'], $songs[1]);
    }

    public function testGetAllSongsSortsArtistsIgnoringLeadingArticles(): void
    {
        $contestStmt = $this->stubActiveContest(1);
        $nomineesStmt = $this->createMock(PDOStatement::class);
        $nomineesStmt->method('execute')->willReturn(true);
        $nomineesStmt->method('fetch')->willReturnOnConsecutiveCalls(
            ['id' => 1, 'song' => 'Who\'s That', 'artist' => 'The War On Drugs'],
            ['id' => 2, 'song' => 'Burning Out', 'artist' => 'The Linda Lindas'],
            ['id' => 3, 'song' => 'Zoom 97', 'artist' => 'Kurt Vile'],
            ['id' => 4, 'song' => 'Sun Has Set', 'artist' => 'beabadoobee'],
            ['id' => 5, 'song' => 'Marianne', 'artist' => 'A Giant Dog'],
            false,
        );

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls($contestStmt, $nomineesStmt);

        $artists = array_column($this->top11->getAllSongs(), 'artist');

        $this->assertSame(
            ['beabadoobee', 'A Giant Dog', 'Kurt Vile', 'The Linda Lindas', 'The War On Drugs'],
            $artists
        );
    }

    public function testSortKeyOnlyStripsWholeLeadingArticles(): void
    {
        $this->assertSame('war on drugs', PostgresTop11::sortKey('The War On Drugs'));
        $this->assertSame('theo katzman', PostgresTop11::sortKey('Theo Katzman'));
        $this->assertSame('anthrax', PostgresTop11::sortKey('Anthrax'));
        $this->assertSame('the', PostgresTop11::sortKey('The'));
    }

    public function testGetAllSongsReturnsEmptyWhenNoActiveContest(): void
    {
        $noContestStmt = $this->createMock(PDOStatement::class);
        $noContestStmt->method('execute')->willReturn(true);
        $noContestStmt->method('fetch')->willReturn(false);
        $this->mockDb->method('prepare')->willReturn($noContestStmt);

        $this->assertSame([], $this->top11->getAllSongs());
    }

    public function testAddVoteRejectsWhenContestIsClosed(): void
    {
        $contestStmt = $this->stubActiveContest(1);
        $statusStmt = $this->createMock(PDOStatement::class);
        $statusStmt->method('execute')->willReturn(true);
        $statusStmt->method('fetch')->willReturn(['status' => 'closed']);

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls($contestStmt, $statusStmt);

        $this->expectExceptionMessage('Top 11 voting is not currently open for this contest');
        $this->top11->addVote(10);
    }

    public function testAddVoteRejectsASongNotInTheNomineePool(): void
    {
        $contestStmt = $this->stubActiveContest(1);
        $statusStmt = $this->createMock(PDOStatement::class);
        $statusStmt->method('execute')->willReturn(true);
        $statusStmt->method('fetch')->willReturn(['status' => 'open']);
        $nomineeCheckStmt = $this->createMock(PDOStatement::class);
        $nomineeCheckStmt->method('execute')->willReturn(true);
        $nomineeCheckStmt->method('fetch')->willReturn(false);

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls($contestStmt, $statusStmt, $nomineeCheckStmt);

        $this->expectExceptionMessage('This song is not on the ballot for this contest');
        $this->top11->addVote(999);
    }

    public function testAddVoteInsertsAVoteForANomineeSong(): void
    {
        $contestStmt = $this->stubActiveContest(1);
        $statusStmt = $this->createMock(PDOStatement::class);
        $statusStmt->method('execute')->willReturn(true);
        $statusStmt->method('fetch')->willReturn(['status' => 'open']);
        $nomineeCheckStmt = $this->createMock(PDOStatement::class);
        $nomineeCheckStmt->method('execute')->willReturn(true);
        $nomineeCheckStmt->method('fetch')->willReturn(['1' => 1]);

        $insertStmt = $this->createMock(PDOStatement::class);
        $insertStmt->expects($this->once())
            ->method('execute')
            ->with($this->callback(function (array $params) {
                return $params[':contest_id'] === 1 && $params[':song_id'] === 10;
            }))
            ->willReturn(true);

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls(
            $contestStmt,
            $statusStmt,
            $nomineeCheckStmt,
            $insertStmt,
        );

        $this->top11->pendingVoterEmail = 'jane@example.com';
        $result = $this->top11->addVote(10);

        $this->assertTrue($result);
    }

    public function testAddVoteThrowsWithNoActiveContest(): void
    {
        $noContestStmt = $this->createMock(PDOStatement::class);
        $noContestStmt->method('execute')->willReturn(true);
        $noContestStmt->method('fetch')->willReturn(false);
        $this->mockDb->method('prepare')->willReturn($noContestStmt);

        $this->expectExceptionMessage('No active Top 11 contest to vote in');
        $this->top11->addVote(10);
    }

    public function testRecordUserVoteStoresVoterIdentityForSubsequentAddVoteCalls(): void
    {
        $result = $this->top11->recordUserVote('jane@example.com', 'auth0|123');

        $this->assertTrue($result);
        $this->assertSame('jane@example.com', $this->top11->pendingVoterEmail);
        $this->assertSame('auth0|123', $this->top11->pendingVoterAuth0Id);
    }

    public function testHasUserVotedThisWeekReturnsFalseWithNoActiveContest(): void
    {
        $noContestStmt = $this->createMock(PDOStatement::class);
        $noContestStmt->method('execute')->willReturn(true);
        $noContestStmt->method('fetch')->willReturn(false);
        $this->mockDb->method('prepare')->willReturn($noContestStmt);

        $this->assertFalse($this->top11->hasUserVotedThisWeek('jane@example.com'));
    }

    public function testHasUserVotedThisWeekReturnsFalseForEmptyEmail(): void
    {
        $contestStmt = $this->stubActiveContest(1);
        $this->mockDb->method('prepare')->willReturn($contestStmt);

        $this->assertFalse($this->top11->hasUserVotedThisWeek(''));
    }

    public function testHasUserVotedThisWeekReturnsTrueWhenAVoteExists(): void
    {
        $contestStmt = $this->stubActiveContest(1);
        $voteCheckStmt = $this->createMock(PDOStatement::class);
        $voteCheckStmt->method('execute')->willReturn(true);
        $voteCheckStmt->method('fetch')->willReturn(['1' => 1]);

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls($contestStmt, $voteCheckStmt);

        $this->assertTrue($this->top11->hasUserVotedThisWeek('jane@example.com'));
    }

    public function testAddContestantInsertsAContestantRow(): void
    {
        $contestStmt = $this->stubActiveContest(1);
        $insertStmt = $this->createMock(PDOStatement::class);
        $insertStmt->expects($this->once())
            ->method('execute')
            // Bind as the 'true'/'false' string literals, not native PHP
            // bools: PDO's native (non-emulated) pgsql prepares raised
            // "invalid input syntax for type boolean" on a real Neon branch
            // when passing a native bool for entered_contest/newsletter_opt_in
            // -- confirmed only by testing against real Postgres, not mocks.
            ->with($this->callback(function (array $params) {
                return $params[':first_name'] === 'Jane'
                    && $params[':entered_contest'] === 'true'
                    && $params[':newsletter_opt_in'] === 'false';
            }))
            ->willReturn(true);

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls($contestStmt, $insertStmt);

        $result = $this->top11->addContestant('Jane', 'Doe', 'jane@example.com', '555-1234', 'yes', 'no');

        $this->assertTrue($result);
    }

    public function testAddContestantBindsTheInverseBooleanCombination(): void
    {
        $contestStmt = $this->stubActiveContest(1);
        $insertStmt = $this->createMock(PDOStatement::class);
        $insertStmt->expects($this->once())
            ->method('execute')
            ->with($this->callback(function (array $params) {
                return $params[':entered_contest'] === 'false'
                    && $params[':newsletter_opt_in'] === 'true';
            }))
            ->willReturn(true);

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls($contestStmt, $insertStmt);

        $result = $this->top11->addContestant('Bob', 'Smith', 'bob@example.com', '555-5678', 'no', 'yes');

        $this->assertTrue($result);
    }

    public function testAddWriteInInsertsAWriteInRow(): void
    {
        $contestStmt = $this->stubActiveContest(1);
        $insertStmt = $this->createMock(PDOStatement::class);
        $insertStmt->expects($this->once())
            ->method('execute')
            ->with([':contest_id' => 1, ':write_in' => 'Some Band - Some Song', ':voter_email' => null])
            ->willReturn(true);

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls($contestStmt, $insertStmt);

        $result = $this->top11->addWriteIn('Some Band - Some Song');

        $this->assertTrue($result);
    }

    public function testAddWriteInRecordsThePendingVoterEmail(): void
    {
        $contestStmt = $this->stubActiveContest(1);
        $insertStmt = $this->createMock(PDOStatement::class);
        $insertStmt->expects($this->once())
            ->method('execute')
            ->with([':contest_id' => 1, ':write_in' => 'Some Band - Some Song', ':voter_email' => 'jane@example.com'])
            ->willReturn(true);

        $this->mockDb->method('prepare')->willReturnOnConsecutiveCalls($contestStmt, $insertStmt);

        $this->top11->pendingVoterEmail = 'jane@example.com';
        $result = $this->top11->addWriteIn('Some Band - Some Song');

        $this->assertTrue($result);
    }

    public function testAddWriteInThrowsWithNoActiveContest(): void
    {
        $noContestStmt = $this->createMock(PDOStatement::class);
        $noContestStmt->method('execute')->willReturn(true);
        $noContestStmt->method('fetch')->willReturn(false);
        $this->mockDb->method('prepare')->willReturn($noContestStmt);

        $this->expectExceptionMessage('No active Top 11 contest to write in for');
        $this->top11->addWriteIn('Some Band - Some Song');
    }
}
