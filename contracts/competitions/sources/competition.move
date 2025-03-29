
#[allow(unused_field, duplicate_alias)]
module competitions::competitions;

use sui::{object, transfer};
use sui::event;
use sui::tx_context::TxContext;

public struct Competition has key, store {
    id: UID,
    competition_id: ID,
    organizer: address,
    metadata: vector<u8>,  // JSON or other encoded metadata
    max_participants: u64,
    prize_distribution: vector<u64>,  // Prize structure (1st place, 2nd place, etc.)
    participants: vector<address>,
    winners: vector<address>,
    prize_pool: u64,
    is_open: bool,
}

public struct Winner has key, store {
    id: UID,
    address: address,
    position: u64,
}

public struct Prize has key, store {
    id: UID,
    amount: u64,
    position: u64,
}

#[allow(unused_field)]
const EMaxParticipantsReached: u64 = 1;
const EAlreadyRegistered: u64 = 2;
const ECompetitionClosed: u64 = 3;
const ENotOrganizer: u64 = 4;
// const EInvalidWinnerCount: u64 = 5;
const EPrizeDistributionMismatch: u64 = 6;
const EWinnerNotSet: u64 = 7;

public struct CompetitionCreated has copy, drop  {
    competition_id: ID,
    organizer: address,
    max_participants: u64,
    prize_pool: u64,
    prize_distribution: vector<u64>,
}

public struct ParticipantRegistered has copy, drop {
    competition_id: ID,
    participant: address,
}

public struct WinnersDeclared has copy, drop {
    competition_id: ID,
    winners: vector<address>,
}

public struct PrizesDistributed has copy, drop {
    competition_id: ID,
    winners: vector<address>,
}

public fun create_competition(
    metadata: vector<u8>,
    max_participants: u64,
    prize_distribution: vector<u64>,
    ctx: &mut TxContext
) {
    let organizer = ctx.sender();
    let total_prizes = vector::fold!(prize_distribution, 0, |acc, prize| acc + prize);

    let competition = Competition {
        id: object::new(ctx),
        organizer,
        competition_id: object::id_from_address(ctx.fresh_object_address()),
        metadata,
        max_participants,
        prize_distribution,
        participants: vector::empty(),
        winners: vector::empty(),
        prize_pool: 0,
        is_open: true,
    };

    event::emit(CompetitionCreated {
        competition_id: competition.competition_id,
        organizer,
        max_participants,
        prize_pool: total_prizes,
        prize_distribution
    });

    // Transfer the competition object to the organizer
    transfer::public_share_object(competition);
}

// public fun get_competitions(ctx: &mut TxContext): Competition {
//     let competitions = vector::empty<Competition>();
//     let competition = Competition {
//         id: object::new(ctx),
//         organizer: ctx.sender(),
//         competition_id: object::id_from_address(ctx.fresh_object_address()),
//         metadata: vector::empty(),
//         max_participants: 0,
//         prize_distribution: vector::empty(),
//         participants: vector::empty(),
//         winners: vector::empty(),
//         prize_pool: 0,
//         is_open: true,
//     };

//     vector::push_back(&mut competitions, competition)
// }

public fun register(competition: &mut Competition, ctx: &mut TxContext) {
    assert!(competition.is_open, ECompetitionClosed);
    assert!(vector::length(&competition.participants) < competition.max_participants, EMaxParticipantsReached);

    let participant = ctx.sender();
    assert!(vector::contains(&competition.participants, &participant) == false, EAlreadyRegistered);

    vector::push_back(&mut competition.participants, participant);
    competition.prize_pool = competition.prize_pool;

    event::emit(ParticipantRegistered {
        competition_id: competition.competition_id,
        participant,
    });
}

public fun set_winners(competition: &mut Competition, winners: vector<address>, ctx: &mut TxContext) {
    assert!(competition.organizer == ctx.sender(), ENotOrganizer);
    assert!(vector::length(&winners) == vector::length(&competition.prize_distribution), EPrizeDistributionMismatch);

    while (!vector::is_empty(&competition.winners)) {
        let _ = vector::pop_back(&mut competition.winners);
    };

    let mut i = 0;
    while (i < vector::length(&winners)) {
        let winner_address = *vector::borrow(&winners, i);
        
        let winner_obj = Winner {
            id: object::new(ctx),
            address: winner_address,
            position: i,
        };

        vector::push_back(&mut competition.winners, winner_address);
        transfer::public_share_object(winner_obj);

        i = i + 1;
    };

    event::emit(WinnersDeclared {
        competition_id: competition.competition_id,
        winners: competition.winners,
    });

    distribute_prizes(competition, ctx);
}



public fun distribute_prizes(competition: &mut Competition, ctx: &mut TxContext) {
    assert!(
        vector::length(&competition.winners) == vector::length(&competition.prize_distribution),
        EWinnerNotSet
    );

    let mut i = 0;
    while (i < vector::length(&competition.winners)) {
        let winner = *vector::borrow(&competition.winners, i);
        let prize = *vector::borrow(&competition.prize_distribution, i);

        let winner_obj = Winner {
            id: object::new(ctx),
            address: winner,
            position: i,
        };

        let prize_obj = Prize {
            id: object::new(ctx),
            amount: prize,
            position: i,
        };

        transfer::public_share_object(winner_obj);
        transfer::public_share_object(prize_obj);

        i = i + 1;
    }
}
