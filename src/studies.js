import content from './content.json';

export const studies = [
    {
        id: 8, slug: 'bookrah', reading: 'booking-api-retries',
        title: 'Bookrah — From a salon listing to a confirmed booking',
        description: 'How Jobaed Bhuiyan built Laravel booking and subscription workflows for Bookrah and connected order notifications to Twilio.',
        intro: 'A customer wants a haircut on Thursday. The salon wants to manage its service list and renew its premium plan. Both use Bookrah, but only one of those actions should put a customer on the calendar.',
        sections: [
            ['Two sides of a booking', 'The provider starts by publishing a profile and services. A customer can then discover a nearby business, compare its services and choose an appointment. The service listing connects those two journeys.',
             'I built the Laravel APIs and database structures behind these workflows. A useful way to understand the data is to ask who owns each change. The salon edits its offerings. The customer chooses a service. The resulting booking concerns both of them.'],
            ['What a notification means', 'I also built the subscription workflow and integrated Twilio for automated order and subscription notifications. The distinction matters when the same business receives both kinds of updates.',
             'For example, an appointment message should help staff identify the service and time. A renewal message should tell the business which plan changed. A generic “order successful” leaves staff guessing which screen to open.'],
            ['A delivery check', 'One scenario I would use to review the integration is a slow message delivery after a successful booking. Can the customer still find the appointment while waiting for the message?',
             'I would check the appointment record and message delivery separately. If the booking exists, the recovery action should concern the notification. Asking the customer to book again risks taking a second slot.'],
        ],
    },
    {
        id: 3, slug: 'n4n', reading: 'mysql-nearby-search',
        title: 'N4N — Connecting neighbours who need help',
        description: 'Inside Jobaed Bhuiyan’s work on nearby discovery, location alerts, assignments, real-time chat and local moderation for N4N.',
        intro: 'Imagine asking a neighbour to help carry a desk upstairs. A nearby volunteer replies immediately. Five minutes later, someone else opens the original alert. What should they see?',
        sections: [
            ['Finding the right neighbours', 'N4N lets neighbours post requests and offers of help. I designed the nearby discovery APIs and implemented location-based alerts. The feed serves someone browsing the neighbourhood, while an alert can reach a volunteer who has the app closed.',
             'The desk example highlights the difference. A post can still be nearby long after someone has agreed to help. Distance answers one question. Availability answers another.'],
            ['From a reply to an assignment', 'I designed the request and assignment APIs and implemented real-time messaging. Chat gives neighbours room to ask about details such as the time or the number of stairs.',
             'An assignment gives the group a clearer answer than a conversation alone. “I can come after six” is an offer. Knowing who has taken the task lets the requester coordinate with that person.'],
            ['When an alert outlives the request', 'A useful review exercise is to open the same alert on two phones, assign the task on one and return to the other. I would check that the second volunteer sees the current assignment before making a trip.',
             'I also worked on moderation. Local moderators can investigate reports and apply penalties. That gives neighbours a way to raise concerns when a conversation or an offer of help goes wrong.'],
        ],
    },
    {
        id: 2, slug: 'hobby-nexus', reading: 'laravel-live-auction-bids',
        title: 'The Hobby Nexus — Live bidding alongside direct sales',
        description: 'How Jobaed Bhuiyan worked on live bids, bidder state, vendor transactions and payments in a multi-vendor marketplace.',
        intro: 'A shopper sees a price of $50. On a fixed-price listing, that is the amount they can buy at. In a live auction, another bidder could change it while the shopper is looking at the screen.',
        sections: [
            ['One catalog, two buying decisions', 'The Hobby Nexus supports direct purchases and real-time auctions. I built backend logic for products, vendors and transactions. Both purchase paths need to connect an item to its seller.',
             'The paths diverge at the shopper’s next action. A direct buyer moves toward checkout. A bidder makes an offer and needs to know where it stands as other offers arrive.'],
            ['What each bidder needs to see', 'I implemented live bidding and user-state management. Consider two people looking at the same auction. One bids $55 and the other follows with $60. The current price is shared, but the people looking at it need different feedback.',
             'The first bidder needs to know they have been outbid. The second needs to know they are leading. A price update alone leaves both people doing the arithmetic and guessing whether their bid was accepted.'],
            ['Following the sale through payment', 'I supported payment integration alongside the marketplace transaction work. A leading bid can change before the auction closes, so it is important to distinguish the current leader from the final buyer.',
             'For a walkthrough, I would reconnect the first bidder after the auction ends and compare the result with the vendor’s transaction view. Both screens should agree about the final amount and who can proceed to payment.'],
        ],
    },
].map(study => {
    const project = content.projects.find(item => item.id === study.id);
    return {
        ...study, path: '/projects/' + study.slug + '/', date: '2026-12-24',
        topic: 'Case study', image: project.image, alt: project.title + ' product screenshot',
        references: [[project.title, project.links[0].url], ['Related engineering article', '/blog/' + study.reading + '/']],
    };
});
