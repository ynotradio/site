<?php

namespace YNotRadio\Models;

require_once __DIR__ . '/Schedule.php';
require_once __DIR__ . '/../lib/Database.php';
require_once __DIR__ . '/implementations/PostgresSchedule.php';

use YNotRadio\Lib\Database;
use YNotRadio\Models\Implementations\PostgresSchedule;

class ScheduleFactory {
    public static function create() {
        return new PostgresSchedule(Database::getPostgres());
    }
}
