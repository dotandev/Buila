module names::names {
    use sui::{object, transfer, balance};
    use sui::event;
    use sui::tx_context::TxContext;
    use sui::vec_set::VecSet;
    use sui::balance::Balance;
    
    public struct SuiName has key, store {
        id: UID,
        owner: address,
        name: vector<u8>,
        coolness_score: u64,
    }

    public struct NameRegistered has copy, drop {
        owner: address,
        name: vector<u8>,
        coolness_score: u64,
        fee: u64,
    }
    
    /// Errors
    const ENameAlreadyTaken: u64 = 1;
    const EInvalidPayment: u64 = 2;
    
    const TREASURY: address = @0x123; 
    
    public fun register_suiname(
        name: vector<u8>,
        payment: Balance<u64>,
        ctx: &mut TxContext
    ): SuiName {
        let sender = ctx.sender();
        let coolness_score = calculate_coolness(&name);
        let fee = coolness_score * 100; 
        
        // Ensure payment is correct
        assert!(balance::value(&payment) >= fee, EInvalidPayment);
        
        transfer::public_transfer(TREASURY, balance::value(&payment));
        
        let suiname = SuiName {
            id: object::new(ctx),
            owner: sender,
            name,
            coolness_score,
        };
        
        event::emit(NameRegistered {
            owner: sender,
            name: suiname.name,
            coolness_score,
            fee,
        });
        
        suiname
    }
    
    fun calculate_coolness(name: &vector<u8>): u64 {
        let length = vector::length(name);
        let mut score = length * 10; // Longer names get higher score
        
        // Bonus points for special characters
        while (ch in name) {
            if (*ch as u8) == 95 || (*ch as u8) == 45 { // Underscore (_) or hyphen (-)
                score = score + 20;
            }
        }
        score
    }

    public fun transfer_suiname(suiname: &mut SuiName, new_owner: address, ctx: &mut TxContext) {
        assert!(ctx.sender() == suiname.owner, EInvalidPayment);
        
        suiname.owner = new_owner;
        
        event::emit(NameRegistered {
            owner: new_owner,
            name: suiname.name,
            coolness_score: suiname.coolness_score,
            fee: 0, // No fee for transfer
        });
    }
}


