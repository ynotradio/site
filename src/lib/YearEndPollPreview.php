<?php

namespace YNotRadio\Lib;

/**
 * Admin preview of an unopened Year End Poll and draft staff picks. Payload's
 * Preview button links here with ?preview=<expires>.<hmac>, signed with
 * YEP_PREVIEW_SECRET (see payload/src/features/yep-preview). The Payload login
 * cookie lives on the admin's domain, so the signed link is how this site
 * knows an editor sent the visitor. ?preview=0 ends it.
 */
class YearEndPollPreview
{
    public static function isOn(array &$session, array $query, string $secret, int $now): bool
    {
        $param = $query['preview'] ?? null;
        if ($param === '0') {
            unset($session['yep_preview_until']);
        } elseif (is_string($param)) {
            $expires = self::expiry($param, $secret, $now);
            if ($expires !== null) {
                $session['yep_preview_until'] = $expires;
            }
        }
        return ($session['yep_preview_until'] ?? 0) > $now;
    }

    public static function sign(int $expires, string $secret): string
    {
        return $expires . '.' . hash_hmac('sha256', "yep-preview:{$expires}", $secret);
    }

    private static function expiry(string $token, string $secret, int $now): ?int
    {
        if ($secret === '' || !preg_match('/^(\d+)\.[0-9a-f]{64}$/', $token, $match)) {
            return null;
        }
        $expires = (int)$match[1];
        if ($expires <= $now || !hash_equals(self::sign($expires, $secret), $token)) {
            return null;
        }
        return $expires;
    }
}
