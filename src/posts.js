export const posts = [
    {
        slug: 'laravel-ai-code-review',
        title: 'How to review AI-generated Laravel code before merging',
        topic: 'Laravel · AI',
        date: '2026-12-24',
        alt: 'A developer reviewing a code change through a robotic magnifying glass',
        description: 'Review an AI-generated Laravel booking change with a failing feature test, a clear cancellation rule and a checklist for database side effects.',
        intro: 'A coding agent adds a Cancel button to a booking screen. The controller updates the status, the test passes and the diff is short. Then someone asks a question the task never answered. If a customer taps Cancel twice, how many messages should the salon receive?',
        sections: [
            ['Write the rule before reading the patch',
             'For this example, a confirmed booking can be cancelled once. A second request returns the same cancelled state. The slot becomes available once and the salon receives one cancellation notification. A completed appointment cannot be cancelled.',
             'Give the agent the existing controller, a neighbouring feature test and those rules. Ask for a list of affected files before requesting code. A proposal that changes every booking status or introduces a second notification system deserves a closer look.'],
            ['Run the same request twice',
             'A test that checks only the response code misses duplicate work. In a Laravel app that sends a BookingCancelled notification to the salon owner, start with this feature test. Adapt the fixture names and response contract to your application.',
             'Run it against the original implementation first. If the test already passes, confirm that it exercises the real notification path before using it as evidence for a fix.',
             `Notification::fake();
$this->actingAs($booking->customer);
$url = "/api/bookings/{$booking->id}/cancel";

$this->postJson($url)->assertOk();
$this->postJson($url)->assertOk();

$this->assertSame('cancelled', $booking->fresh()->status);
Notification::assertSentToTimes(
    $booking->salon->owner, BookingCancelled::class, 1
);`],
            ['Inspect the write that makes the decision',
             'Two requests can both read “confirmed” before either writes. Look for a conditional update that includes the current status, or a transaction that locks the row before checking it. The request that changes the record should own the side effects. If a bulk update replaces a model save, check whether the application relied on a model observer.',
             'The sequential test above will not exercise concurrent requests. Use two database connections for that case. Also force a rollback after the status change and check that the salon gets no cancellation message.'],
            ['Leave a useful review note',
             'A good handoff names the rule, the evidence and what remains untested. For example, “The retry test now receives one notification. I still need to check two concurrent cancellations against MySQL.” That tells the next engineer exactly where to start.',
             'Laravel Boost can supply framework context to a coding agent. The rule about completed appointments still has to come from the product team. Keep that rule in a test so it survives the next change of tools.'],
        ],
        references: [['Laravel Boost', 'https://laravel.com/docs/13.x/boost'], ['Testing Laravel notifications', 'https://laravel.com/docs/13.x/notifications#testing']],
    },
    {
        slug: 'nextjs-laravel-reverb',
        title: 'Keeping Next.js auction prices in sync with Laravel Reverb',
        topic: 'Next.js · Laravel',
        date: '2026-12-24',
        alt: 'An auction gavel connected to two browser windows showing matching price updates',
        description: 'Combine a Next.js server-rendered price with Laravel Reverb events. Handle delayed messages, reconnects and bids placed while the page loads.',
        intro: 'One tab shows ৳1,200. A second tab shows ৳1,350. Both say “Live”. The price in the first tab was correct when the server rendered it, but someone placed another bid before the browser finished subscribing. A working WebSocket connection can still leave a stale screen.',
        sections: [
            ['Start with a versioned snapshot',
             'Have the Laravel endpoint return the auction ID, current price in minor units, status and a revision number. Increment the revision in the same transaction that accepts the bid. A closing event also changes the revision, even if the price stays the same.',
             'In the Next.js App Router, fetch the initial snapshot in a Server Component. Pass the plain data into a Client Component that owns the subscription. This example assumes a public auction endpoint.',
             `const response = await fetch(
  process.env.API_URL + '/auctions/' + id,
  { cache: 'no-store' }
)
if (!response.ok) throw new Error('Auction unavailable')
return <LivePrice initial={await response.json()} />`],
            ['Close the gap after subscribing',
             'When Laravel Echo confirms the subscription, fetch the current snapshot again. Apply the same comparison to both HTTP responses and Reverb events. If revision 43 arrives while the second request is still loading, the slower response at revision 42 must not replace it.',
             'This reducer assumes each event contains a complete public snapshot. With partial updates, a gap in the sequence needs a fresh snapshot instead.',
             `function applySnapshot(next) {
  setAuction(current =>
    next.id === current.id && next.revision > current.revision
      ? next
      : current
  )
}`],
            ['Keep the database in charge',
             'Laravel can dispatch the broadcast after commit using ShouldDispatchAfterCommit. Send only public fields on the auction channel. The browser displays the latest known price, while the bid endpoint checks the current price and closing time again.',
             'During a disconnect, replace the Live label with Reconnecting. Fetch a fresh snapshot on resubscription and keep the warning visible until it succeeds. Leave the old channel when navigating to another auction.'],
            ['Reproduce the missed bid',
             'Pause the first browser between rendering and subscribing. Place a bid from another browser, then let the first one connect. Without placing a third bid, check whether both tabs agree. Repeat while closing the auction at the same price to catch code that compares only amounts.',
             'For a final check, deliver the same revision twice. The display should stay steady and any price-change animation should run only once.'],
        ],
        references: [['Laravel broadcasting', 'https://laravel.com/docs/13.x/broadcasting'], ['Fetching data in Next.js', 'https://nextjs.org/docs/app/getting-started/fetching-data']],
    },
    {
        slug: 'laravel-live-auction-bids',
        alt: 'Two bidding paddles above a single auction lot',
        title: 'Two bids, one winner: handling concurrent bids in Laravel',
        topic: 'Laravel · MySQL',
        date: '2026-12-24',
        description: 'What happens when two bidders beat the same price? Walk through a Laravel transaction, a row lock and a test that catches stale auction updates.',
        intro: 'An auction is sitting at ৳1,000. Two people see the same screen. One bids ৳1,200 and the other bids ৳1,100. Both requests arrive before either browser receives an update. If each request checks the old price, the lower bid can overwrite the higher one.',
        sections: [
            ['Lock the auction before checking the price',
             'The shared record is the auction. Locking the latest bid leaves an awkward question for the first bidder, when there is no bid to lock. In MySQL with InnoDB, I would start a transaction and fetch the auction row with lockForUpdate(). Every path that accepts bids needs to follow the same rule.',
             'Here is the core of a Laravel service after authorization and input validation. Amounts are integers in the smallest currency unit. The example assumes a fixed closing time and a positive minimum increment.',
             `DB::transaction(function () use ($auctionId, $bidderId, $amount) {
    $auction = Auction::query()
        ->lockForUpdate()
        ->findOrFail($auctionId);

    $minimum = $auction->price + $auction->increment;
    if ($auction->ends_at <= now() || $amount < $minimum) {
        throw ValidationException::withMessages([
            'amount' => 'Auction closed or bid too low.',
        ]);
    }

    $auction->bids()->create([
        'bidder_id' => $bidderId,
        'amount' => $amount,
    ]);
    $auction->price = $amount;
    $auction->save();
});`],
            ['Send the update after commit',
             'Suppose the higher bid gets the lock first. The second request waits, reads ৳1,200 and rejects ৳1,100. If the lower bid gets there first, both bids can succeed in sequence. With a ৳100 increment, either order ends at ৳1,200.',
             'Broadcast the price after the transaction commits. A client that receives an older event late should ignore it. An increasing revision on the auction makes that comparison easy, and a fresh snapshot on reconnect fills any gaps.'],
            ['Test the final price and the history',
             'Run two workers against the same test auction using separate database connections. Pause the first worker after it takes the lock, start the second, then release the first. Repeat with the order reversed. Check the accepted bid history as well as the final price. A test that checks only the price can miss an invalid bid recorded in the history.'],
        ],
    },
    {
        slug: 'booking-api-retries',
        alt: 'A single confirmed calendar slot beside two tickets',
        title: 'How to retry a booking request without booking twice',
        topic: 'API design',
        date: '2026-12-24',
        description: 'Design a booking API that handles mobile timeouts, repeated taps and two customers choosing the same slot, with concrete request and database examples.',
        intro: 'A customer taps Confirm. The salon receives a booking, but the phone loses its connection before the confirmation arrives. The next tap should take the customer to that reservation. A disabled button alone cannot help after the app restarts.',
        sections: [
            ['Give one booking attempt a stable identity',
             'Generate an idempotency key when the customer confirms a particular selection. Save it with the pending request on the device and reuse it when retrying. Changing the service or the time starts a new attempt.',
             'For example, a retry would send the same key and body as the first request.',
             `POST /api/bookings
Idempotency-Key: 85247df1-6556-468b-a872-b2238aeae42a
Content-Type: application/json

{"service_id": 12, "slot_id": 421}`],
            ['Separate duplicate requests from competing customers',
             'Store a unique pair of customer ID and request key. Within one transaction, claim that pair, reserve the slot and save the booking ID and response. On a duplicate key, read the committed result for that customer. Compare the original selection with the retry before returning the saved response. Reject a changed selection under the same key with a conflict.',
             'Two different customers will have different keys. For a single-capacity slot, use a separate occupancy table with a unique slot ID. Only one insert can win. Release the occupancy row on cancellation while keeping the original booking history. For variable-length appointments, a unique start time alone cannot prevent overlapping reservations.'],
            ['Check what the customer receives',
             'Simulate a dropped response immediately after commit. Retry twice and confirm that all successful responses carry the same booking ID. Then submit the same slot as another customer and check that the API reports it as unavailable.',
             'Finally, count confirmation messages. Queue one notification for each newly created booking and deduplicate delivery by booking ID and event type. Otherwise a perfectly consistent database can still leave the customer with three confirmation texts.'],
        ],
    },
    {
        slug: 'mysql-cursor-pagination',
        alt: 'A cursor selecting one record from a database feed',
        title: 'Cursor pagination for a busy MySQL activity feed',
        topic: 'MySQL · Performance',
        date: '2026-12-24',
        description: 'Use a timestamp and ID together to page through a changing feed. See the SQL, matching index and a Laravel cursor pagination example.',
        intro: 'Imagine a neighbourhood feed with posts 105, 104 and 103 on the first page. While someone reads, post 106 arrives. A second query that skips three rows now starts at 103. The reader sees a duplicate even though every post has a unique ID.',
        sections: [
            ['Make the last visible row the boundary',
             'Order by creation time and use the ID to break ties. A timestamp alone can lose posts when several neighbours publish in the same second. For a descending feed, select rows older than the cursor, including rows at the same time with a smaller ID.',
             'This example uses the last row from the previous page as the boundary. Bind the neighbourhood and cursor values in application code.',
             `SELECT id, created_at, title
FROM posts
WHERE neighbourhood_id = 7
  AND (created_at < '2026-12-20 09:00:00'
       OR (created_at = '2026-12-20 09:00:00' AND id < 103))
ORDER BY created_at DESC, id DESC
LIMIT 20;`],
            ['Give MySQL a matching index',
             'For this particular query, start with an index on (neighbourhood_id, created_at, id). The equality condition narrows the search to one neighbourhood, and MySQL can scan the remaining columns in reverse order. Check the plan with EXPLAIN on representative data before adding more indexes.',
             'In Laravel, cursorPaginate builds the next-page condition from the ordered columns. Both columns should be non-null, selected and stable.',
             `$posts = Post::where('neighbourhood_id', $areaId)
    ->orderByDesc('created_at')
    ->orderByDesc('id')
    ->cursorPaginate(20);`],
            ['Decide when to show new posts',
             'Keep the current list in place while the reader scrolls. Show a “New posts” button that reloads the first page when tapped. The cursor keeps the reader moving through older posts while new ones wait above the boundary.',
             'Test with several posts sharing a timestamp, insert another post between requests, and delete the row that supplied the cursor. The remaining older posts should still appear once each. If the feed sorts by a changing popularity score, this approach alone cannot guarantee a stable order.'],
        ],
    },
].map(post => ({ ...post, image: `/images/blog/${post.slug}.jpg`, path: `/blog/${post.slug}/` }));
