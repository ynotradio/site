<?php

// filepath: /workspaces/site/src/models/ModernRockMadnessFactory.php

namespace YNotRadio\Models;

require_once(__DIR__ . "/ModernRockMadness.php");
require_once(__DIR__ . "/implementations/PostgresModernRockMadness.php");
require_once(__DIR__ . "/../lib/Database.php");

use YNotRadio\Models\Implementations\PostgresModernRockMadness;
use YNotRadio\Lib\Database;

/**
 * Factory class for creating ModernRockMadness model instances
 */
class ModernRockMadnessFactory
{
    /**
     * @throws \PDOException If the PostgreSQL connection fails
     */
    public static function create(): ModernRockMadness
    {
        return new PostgresModernRockMadness(Database::getPostgres());
    }
}
