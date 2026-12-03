<?php

namespace YNotRadio\Models;

/**
 * What top11.php and _top11_save.php need from the weekly Top 11 contest.
 * Contests are managed in Payload.
 */
interface Top11
{
    /**
     * Get all Top11 entries
     *
     * @return array Array of Top11 entries
     */
    public function getAll(): array;

    /**
     * Get the Top11 status (open or closed)
     *
     * @return string The status
     */
    public function getStatus(): string;

    /**
     * Get the Top11 message
     *
     * @return array The message data
     */
    public function getMessage(): array;

    /**
     * Get all Top11 songs
     *
     * @return array Array of Top11 songs
     */
    public function getAllSongs(): array;

    /**
     * Add a vote for a Top11 song
     *
     * @param int $id The ID of the song
     * @return bool Whether the operation was successful
     */
    public function addVote(int $id): bool;

    /**
     * Add a contestant
     *
     * @param string $firstname First name
     * @param string $lastname Last name
     * @param string $email Email address
     * @param string $phone Phone number
     * @param string $contest Whether to enter the contest
     * @param string $newsletter Whether to sign up for the newsletter
     * @return bool Whether the operation was successful
     */
    public function addContestant(string $firstname, string $lastname, string $email, string $phone, string $contest, string $newsletter): bool;

    /**
     * Add a write-in vote
     *
     * @param string $writeIn The write-in value
     * @return bool Whether the operation was successful
     */
    public function addWriteIn(string $writeIn): bool;

    /**
     * Check if a user has already voted in the current voting period
     *
     * @param string $userEmail The user's email address
     * @param string|null $auth0Id Optional Auth0 user ID for additional security
     * @return bool Whether the user has already voted in the current period
     */
    public function hasUserVotedThisWeek(string $userEmail, ?string $auth0Id = null): bool;

    /**
     * Record that a user has voted in the current voting period
     *
     * @param string $userEmail The user's email address
     * @param string|null $auth0Id Optional Auth0 user ID for additional security
     * @return bool Whether the operation was successful
     */
    public function recordUserVote(string $userEmail, ?string $auth0Id = null): bool;

    /**
     * Get the current voting period identifier
     *
     * @return string The current voting period identifier
     */
    public function getCurrentVotingWeek(): string;
}
