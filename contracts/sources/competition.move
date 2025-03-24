module sui_dao::competition {
    use sui::object;
    use sui::tx_context;
    use sui::balance;
    use sui::transfer;
    use sui::vector;

    struct Competition {
        id: UID,
        organizer: address,
        title: vector<u8>,
        description: vector<u8>,
        prize_pool: balance::Balance<SUI>,
        participants: vector<Participant>,
        judges: vector<address>,
        winner: option<address>,
    }

    struct Participant {
        id: UID,
        user: address,
        submission: vector<u8>,
    }

    public fun create_competition(ctx: &mut TxContext, organizer: address, title: vector<u8>, description: vector<u8>, prize: u64): Competition {
        Competition {
            id: object::new(ctx),
            organizer,
            title,
            description,
            prize_pool: balance::from(prize),
            participants: vector::empty(),
            judges: vector::empty(),
            winner: option::none(),
        }
    }

    public fun join_competition(comp: &mut Competition, ctx: &mut TxContext, user: address, submission: vector<u8>) {
        let participant = Participant {
            id: object::new(ctx),
            user,
            submission,
        };
        vector::push_back(&mut comp.participants, participant);
    }

    public fun set_winner(comp: &mut Competition, judge: address, winner: address) {
        if vector::contains(&comp.judges, judge) {
            comp.winner = option::some(winner);
        }
    }

    public fun distribute_prize(comp: &mut Competition) {
        if let option::some(winner) = comp.winner {
            transfer::transfer(balance::value(&comp.prize_pool), winner);
        }
    }
}
