<?php
date_default_timezone_set('America/New_York');
if (session_status() === PHP_SESSION_NONE) {
    session_start(); #sessions to save login state
}
error_reporting(E_ALL & ~E_NOTICE);

// Use absolute paths for including vendor and env loader
$root_path = $_SERVER['DOCUMENT_ROOT'] ?: dirname(__DIR__);
$vendor_path = $root_path . '/vendor/autoload.php';
$env_loader_path = $root_path . '/partials/__env_loader.php';

require $vendor_path;
require $env_loader_path;

require_once __DIR__ . '/../lib/YearEndPollPreview.php';

/** See YNotRadio\Lib\YearEndPollPreview. */
function yep_preview(): bool
{
    return \YNotRadio\Lib\YearEndPollPreview::isOn($_SESSION, $_GET, $_ENV['YEP_PREVIEW_SECRET'] ?? '', time());
}

/**
 * Connect to the database using environment variables
 * 
 * @return mysqli Database connection
 */
function open_db()
{

    // Use environment variables if available, otherwise fall back to defaults
    $db_name = $_ENV['DB_NAME'];
    $db_user = $_ENV['DB_USER'];
    $db_pass = $_ENV['DB_PASSWORD'];
    $db_hostname = $_ENV['DB_HOST'];
    $db_port = $_ENV['DB_PORT'] ?? 3306;

    // Establish connection with explicit port
    $db = mysqli_connect($db_hostname, $db_user, $db_pass, $db_name, $db_port);
    
    if (!$db) {
        error_log("MySQL connection failed: " . mysqli_connect_error());
        return false;
    }
    
    return $db;
}

function format($text) {
  $text = "<p>" . $text . "</p>";
  $search = array("\r", "\n\n", "\n");
  $replace = array("","</p><p>", "<br/>");
  $text = str_replace($search, $replace, $text);
  return $text;
}

/**
 * Find the on-air DJ for a given time from a schedule array.
 * Pure function for testability.
 *
 * Guards against regressions from issue #208 (gmdate/date mismatch causing
 * wrong DJ to be shown) and the earlier "going missing" bug.
 *
 * @param array  $schedule    Array of schedule slots, each with 'start_time', 'end_time', and 'host'
 * @param string $currentTime Current time in 'H:i:s' format
 * @return string Display name of the on-air DJ, or '' if none found
 */
function find_current_slot(array $schedule, string $currentTime): string {
  foreach ($schedule as $slot) {
    if ($currentTime >= $slot['start_time'] && $currentTime < $slot['end_time']) {
      $display_name = str_replace(['<br>', '<i>', '</i>'], [' ', '', ''], $slot['host']);
      return substr($display_name, 0, 35);
    }
  }
  return '';
}

function on_air(){
  require_once __DIR__ . '/../models/ScheduleFactory.php';
  require_once __DIR__ . '/../models/FeatureManager.php';
  
  // Try to get current on-air DJ from schedule
  try {
    $scheduleModel = \YNotRadio\Models\ScheduleFactory::create();
    
    // Get today's schedule using local date, not UTC
    // This avoids timezone issues where gmdate() can give the next day in UTC while date() is still in local time
    $todaySchedule = $scheduleModel->getByDate(date('Y-m-d'));
    
    // Find current time slot
    return find_current_slot($todaySchedule, date('H:i:s'));
  } catch (\Throwable $e) {
    error_log("Error getting on-air DJ: " . $e->getMessage());
  }
  
  return '';
}
?>
