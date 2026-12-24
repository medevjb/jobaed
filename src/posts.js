export const posts = [
    {
        slug: 'laravel-live-auction-bids',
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
].map(post => ({ ...post, path: `/blog/${post.slug}/` }));
