<?php

namespace YNotRadio\Tests;

use PHPUnit\Framework\TestCase as PHPUnitTestCase;

/**
 * Base test case class with common helpers
 * 
 * Provides utilities for creating mocks, assertions, and test data
 * that are commonly needed across test suites.
 */
abstract class TestCase extends PHPUnitTestCase
{
    /**
     * Assert that a string matches a date format
     * 
     * @param string $format Date format (e.g., 'Y-m-d')
     * @param string $value Value to check
     * @param string $message Optional assertion message
     */
    protected function assertDateFormat(string $format, string $value, string $message = ''): void
    {
        $date = \DateTime::createFromFormat($format, $value);
        $this->assertTrue(
            $date !== false && $date->format($format) === $value,
            $message ?: "Failed asserting that '{$value}' matches date format '{$format}'"
        );
    }
    
    /**
     * Assert that a string is a valid percentage (e.g., "50%")
     * 
     * @param string $value Value to check
     * @param string $message Optional assertion message
     */
    protected function assertPercentageFormat(string $value, string $message = ''): void
    {
        $this->assertMatchesRegularExpression(
            '/^\d+%$/',
            $value,
            $message ?: "Failed asserting that '{$value}' is a valid percentage format"
        );
    }
}
