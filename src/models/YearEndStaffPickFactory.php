<?php

namespace YNotRadio\Models;

require_once __DIR__ . '/YearEndStaffPick.php';
require_once __DIR__ . '/implementations/PostgresYearEndStaffPick.php';
require_once __DIR__ . '/../lib/Database.php';

use YNotRadio\Models\Implementations\PostgresYearEndStaffPick;
use YNotRadio\Lib\Database;

class YearEndStaffPickFactory {
    public static function create(bool $preview = false) {
        return new PostgresYearEndStaffPick(Database::getPostgres(), $preview);
    }
}
