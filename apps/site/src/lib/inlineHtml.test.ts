import { describe, expect, it } from 'vitest';
import { inlineHtml } from './inlineHtml';

describe('inlineHtml', () => {
  it.each([
    ['Sold out<br>2nd show added', 'Sold out<br>2nd show added'],
    ['<i>Indie Hour</i> w/ <B>Josh</B>', '<i>Indie Hour</i> w/ <B>Josh</B>'],
    ['Tom &amp; Jerry &#39;27', 'Tom &amp; Jerry &#39;27'],
    ['Tom & Jerry < 5 > 3', 'Tom &amp; Jerry &lt; 5 &gt; 3'],
    ['<script>alert(1)</script>', '&lt;script&gt;alert(1)&lt;/script&gt;'],
    ['<i onclick="x()">a</i>', '&lt;i onclick="x()"&gt;a</i>'],
    ['&lt;script&gt;', '&lt;script&gt;'],
  ])('%s', (input, expected) => {
    expect(inlineHtml(input)).toBe(expected);
  });
});
