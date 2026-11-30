<?php

namespace YNotRadio\Models;

require_once(__DIR__ . "/Top11.php");
require_once(__DIR__ . "/implementations/PostgresTop11.php");
require_once(__DIR__ . "/../lib/Database.php");

use YNotRadio\Models\Implementations\PostgresTop11;
use YNotRadio\Lib\Database;

class Top11Factory
{
    public static function create(): Top11
    {
        return new PostgresTop11(Database::getPostgres());
    }
}
