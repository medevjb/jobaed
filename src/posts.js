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
        slug: 'laravel-queue-emails',
        title: 'Why a Laravel queue sends a booking email too early',
        topic: 'Laravel · Queues',
        date: '2026-12-24',
        alt: 'Envelopes moving towards a tray on a timed conveyor',
        description: 'Trace a missing booking in a fast queue worker and learn when to dispatch email jobs after a Laravel database transaction commits.',
        intro: 'A booking appears in the dashboard, yet the email worker reports that the booking does not exist. You replay the job and it succeeds. Before increasing the retry count, compare the time the job was picked up with the time the booking transaction committed.',
        sections: [
            ['Follow two database connections',
             'The HTTP request starts a transaction and inserts booking 81. It pushes a job to Redis, then writes the availability record. Meanwhile, a queue worker using another database connection picks up the job. Under normal transaction isolation, it cannot see the uncommitted booking.',
             'If the last write fails and the request rolls back, the worker has an even bigger problem. Booking 81 may never exist. A fixed delay makes the failure harder to reproduce without removing the race.'],
            ['Dispatch at the commit boundary',
             'With an asynchronous queue and a job using Laravel’s Queueable trait, mark this specific dispatch for delivery after commit. Pass the ID so the worker can load the current booking when it starts.',
             'For a connection where every queued action should wait, consider the after_commit setting. Review the other jobs sharing that connection before changing their timing.',
             `DB::transaction(function () use ($data) {
    $booking = Booking::create($data);
    ReserveSlot::forBooking($booking);

    SendConfirmation::dispatch($booking->id)
        ->afterCommit();
});`],
            ['Test rollback separately from delivery',
             'In an integration test, force a failure after dispatch but before commit. Confirm that the queue receives no job. Then let the transaction commit and check that a separate worker can read the record. An outer transaction around the entire test can hide the real commit boundary.',
             'After-commit dispatch still leaves a gap if the process dies between committing and publishing. For a delivery requirement that cannot tolerate that gap, write an outbox entry in the booking transaction and have a worker publish pending entries with a stable delivery key.'],
        ],
        references: [['Laravel queues and transactions', 'https://laravel.com/docs/13.x/queues#jobs-and-database-transactions']],
    },
    {
        slug: 'stripe-webhook-retries',
        title: 'Handling Stripe webhook retries in a Laravel order API',
        topic: 'API design · Laravel',
        date: '2026-12-24',
        alt: 'A delivery truck carrying one parcel between two servers',
        description: 'Separate event delivery from order fulfilment so a repeated Stripe notification cannot create a second shipment.',
        intro: 'A warehouse receives two shipping requests for the same order. There is one payment and one customer. The webhook log shows two deliveries, four minutes apart. Which identifier should the order service use to decide whether another parcel should leave?',
        sections: [
            ['Record the delivery first',
             'Use the official Stripe library to verify the incoming event against the original request body. For accepted events, store the provider event ID in a table with a unique constraint. Keep the work status beside it so an interrupted job can be resumed.',
             'Return success after durable acceptance. If the write fails, the handler has no record to recover from. A background worker can process pending rows without keeping the HTTP request open.'],
            ['Give fulfilment its own key',
             'A delivery ID answers whether this event arrived before. A business key answers whether this order already has a shipment. For a store shipping one parcel per order, enforce uniqueness on order_id in the shipments table. For split deliveries use a fulfilment group instead.',
             'These are two separate constraints in this single-store example. Each migration assumes the referenced columns already exist.',
             `Schema::table('stripe_events', function (Blueprint $table) {
    $table->unique('event_id');
});

Schema::table('shipments', function (Blueprint $table) {
    $table->unique('order_id');
});`],
            ['Rehearse a lost response',
             'Deliver the same test event twice. Then deliver two distinct test events that describe the same completed payment. Both scenarios should leave a single shipment. Also reverse the event order and check that an older update cannot reopen an already fulfilled order.',
             'A unique database row cannot prevent a carrier from printing two labels. If the carrier accepts an idempotency key, reuse the shipment ID across attempts. Otherwise reconcile an uncertain outcome with the carrier before trying again.'],
        ],
        references: [['Stripe webhook delivery and duplicates', 'https://docs.stripe.com/webhooks']],
    },
    {
        slug: 'eloquent-n-plus-one',
        title: 'Fixing N+1 queries in a Laravel marketplace API',
        topic: 'Laravel · MySQL',
        date: '2026-12-24',
        alt: 'A mechanical arm retrieving a batch of folders from a file cabinet',
        description: 'Use Eloquent eager loading and withCount to show seller names and review totals without querying each listing separately.',
        intro: 'A product card shows a title, a seller name and a review count. That looks like three fields. In a loop over 30 listings, a careless implementation can run 61 queries before it has even formatted the response.',
        sections: [
            ['Count the work inside the loop',
             'Start with one query for 30 products. Reading an unloaded seller relationship on each product can add 30 queries. Calling reviews()->count() for each product adds another 30. The controller can look efficient while the API resource quietly does most of the work.',
             'Compare requests for one, ten and thirty products in a development environment. Look for repeated SQL statements where only the bound product or seller ID changes. That pattern is more informative than a single slow request.'],
            ['Load exactly what the card displays',
             'Fetch sellers in a batch and ask the database for a review count. Keep the foreign key on the product and the primary key on the seller so Eloquent can match the rows.',
             'The resource can now read seller.name and reviews_count. Calling the relationship method to count reviews again would undo part of the fix.',
             `$products = Product::query()
    ->select(['id', 'title', 'seller_id'])
    ->with('seller:id,name')
    ->withCount('reviews')
    ->orderByDesc('id')
    ->limit(30)
    ->get();`],
            ['Measure the whole response',
             'In this simplified example, the product query includes a review-count subquery and a second query loads sellers. Count queries after serializing the response. A nested resource or an accessor can still trigger lazy loading.',
             'Check the execution plan for the review count as well. An index on reviews.product_id is a sensible starting point for this query. Fewer round trips are useful, but the database still has to locate the matching reviews.'],
        ],
        references: [['Eloquent eager loading', 'https://laravel.com/docs/13.x/eloquent-relationships#eager-loading']],
    },
    {
        slug: 'mysql-nearby-search',
        title: 'Finding nearby requests with MySQL and Laravel',
        topic: 'MySQL · API design',
        date: '2026-12-24',
        alt: 'A location pin above a neighbourhood with concentric distance rings',
        description: 'Build a neighbourhood search in metres with ST_Distance_Sphere, stable ordering and a response that keeps exact home coordinates private.',
        intro: 'A neighbour needs help carrying a bookshelf. Someone 400 metres away can help, even though the two homes sit on opposite sides of a district boundary. A district filter misses that match. A small radius around the volunteer gives a better starting point.',
        sections: [
            ['Choose one coordinate convention',
             'Suppose the table stores longitude and latitude in separate decimal columns. For the SRID 0 points below, MySQL interprets the first coordinate as longitude and the second as latitude. ST_Distance_Sphere returns a distance in metres. Keep that unit consistent across the API and the query.',
             'This example expects validated coordinates and a bounded radius. The help_requests table contains open and closed requests, and the response needs only a short summary.',
             `$nearby = DB::table('help_requests')
    ->select('id', 'title')
    ->selectRaw(
        'ST_Distance_Sphere(POINT(longitude, latitude),
                            POINT(?, ?)) AS metres',
        [$longitude, $latitude]
    )
    ->where('status', 'open')
    ->having('metres', '<=', $radiusMetres)
    ->orderBy('metres')->orderBy('id')
    ->limit(20)->get();`],
            ['Check the edges of the circle',
             'Create records just inside and outside the selected radius, plus two at exactly the same point. Verify the distance ordering and the ID tie-breaker. Include one closed request at the centre to catch a missing status condition.',
             'For a larger table, narrow the candidate set with an indexed bounding region before doing spherical distance calculations. The corners of a rectangle can be outside the circle, so keep the final distance check.'],
            ['Show enough detail to choose a request',
             'The query result is internal. Map metres to a coarse label such as “within 1 km” before returning it, and omit the original coordinates. Nearby users can choose an appropriate task without seeing an exact home address.',
             'A distance label is still a location clue. Restrict visibility to eligible users and share precise meeting details only after both participants agree. For walking estimates, remember that a river or a railway can make a short straight-line distance a long trip.'],
        ],
        references: [['MySQL spatial distance functions', 'https://dev.mysql.com/doc/refman/8.4/en/spatial-convenience-functions.html']],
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

export const pageSize = 6;
export const blogPath = number => number === 1 ? '/blog/' : `/blog/page/${number}/`;
