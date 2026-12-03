<?php

namespace YNotRadio\Models;

require_once(__DIR__ . "/YearEndPoll.php");
require_once(__DIR__ . "/implementations/PostgresYearEndPoll.php");
require_once(__DIR__ . "/../lib/Database.php");

use YNotRadio\Models\Implementations\PostgresYearEndPoll;
use YNotRadio\Lib\Database;

class YearEndPollFactory
{
    public static function create(bool $preview = false): YearEndPoll
    {
        return new PostgresYearEndPoll(Database::getPostgres(), $preview);
    }
}
