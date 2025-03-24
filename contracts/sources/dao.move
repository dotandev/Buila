module sui_dao::dao {
    use sui::object;
    use sui::balance;
    use sui::tx_context;
    use sui::vector;
    use sui::transfer;

    struct DAO {
        id: UID,
        owner: address,
        members: vector<address>,
        proposals: vector<Proposal>,
        treasury: balance::Balance<SUI>,
    }

    struct Proposal {
        id: UID,
        description: vector<u8>,
        votes_yes: u64,
        votes_no: u64,
        executed: bool,
    }

    public fun create_dao(ctx: &mut TxContext, owner: address): DAO {
        DAO {
            id: object::new(ctx),
            owner,
            members: vector::empty(),
            proposals: vector::empty(),
            treasury: balance::zero(),
        }
    }

    public fun add_member(dao: &mut DAO, member: address) {
        vector::push_back(&mut dao.members, member);
    }

    public fun submit_proposal(dao: &mut DAO, ctx: &mut TxContext, description: vector<u8>) {
        let proposal = Proposal {
            id: object::new(ctx),
            description,
            votes_yes: 0,
            votes_no: 0,
            executed: false,
        };
        vector::push_back(&mut dao.proposals, proposal);
    }

    public fun vote(dao: &mut DAO, proposal_index: u64, vote_yes: bool) {
        let proposal = &mut dao.proposals[proposal_index];
        if vote_yes {
            proposal.votes_yes = proposal.votes_yes + 1;
        } else {
            proposal.votes_no = proposal.votes_no + 1;
        }
    }

    public fun execute_proposal(dao: &mut DAO, proposal_index: u64) {
        let proposal = &mut dao.proposals[proposal_index];
        if proposal.votes_yes > proposal.votes_no {
            proposal.executed = true;
        }
    }
}
