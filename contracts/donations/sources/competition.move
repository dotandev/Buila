#[allow(unused_field, duplicate_alias)]
module donations::donations;

use sui::{object, transfer, balance};
use sui::event;
use sui::tx_context::TxContext;

public struct DonationRequest has key, store {
    id: UID,
    request_id: ID,
    organization: address,
    metadata: vector<u8>,  // JSON metadata describing the donation purpose
    target_amount: u64,
    vault: Vault,  // The capital vault holding funds
    donors: vector<address>,
    votes: vector<address>,
    is_funded: bool,
}

public struct Vault has key, store {
    id: UID,
    balance: u64,
    address: address,
}

public struct DonationRequestCreated has copy, drop {
    request_id: ID,
    organization: address,
    target_amount: u64,
}

public struct DonationReceived has copy, drop {
    request_id: ID,
    donor: address,
    amount: u64,
}

public struct VoteCast has copy, drop {
    request_id: ID,
    voter: address,
}

public struct FundsReleased has copy, drop {
    request_id: ID,
    total_amount: u64,
}

/// Errors
const ENotOrganization: u64 = 1;
const EAlreadyVoted: u64 = 2;
const EInsufficientFunds: u64 = 3;
const ENotEnoughVotes: u64 = 4;

public fun create_donation_request(
    metadata: vector<u8>,
    target_amount: u64,
    ctx: &mut TxContext
): DonationRequest {
    let organization = ctx.sender();

    let vault = Vault {
        id: object::new(ctx),
        balance: 0,
        address: ctx.fresh_object_address(),
    };

    let donation_request = DonationRequest {
        id: object::new(ctx),
        request_id: object::id_from_address(ctx.fresh_object_address()),
        organization,
        metadata,
        target_amount,
        vault,
        donors: vector::empty(),
        votes: vector::empty(),
        is_funded: false,
    };

    event::emit(DonationRequestCreated {
        request_id: donation_request.request_id,
        organization,
        target_amount,
    });

    donation_request
}

public fun donate(donation_request: &mut DonationRequest, amount: u64, ctx: &mut TxContext) {
    let donor = ctx.sender();
    
    donation_request.vault.balance = donation_request.vault.balance + amount;
    
    vector::push_back(&mut donation_request.donors, donor);

    event::emit(DonationReceived {
        request_id: donation_request.request_id,
        donor,
        amount,
    });
}

public fun vote_to_release(donation_request: &mut DonationRequest, ctx: &mut TxContext) {
    let voter = ctx.sender();

    // Ensure donor is not voting multiple times
    assert!(vector::contains(&donation_request.votes, &voter) == false, EAlreadyVoted);
    
    vector::push_back(&mut donation_request.votes, voter);

    event::emit(VoteCast {
        request_id: donation_request.request_id,
        voter,
    });

    // Check if enough votes to release funds (e.g., 70% of donors)
    let donor_count = vector::length(&donation_request.donors);
    let vote_count = vector::length(&donation_request.votes);

    if (donor_count > 0 && (vote_count * 100 / donor_count) >= 70) {
        release_funds(donation_request);
    }
}

/// Release funds to the organization if enough votes are collected
public fun release_funds(donation_request: &mut DonationRequest) {
    assert!(donation_request.vault.balance > 0, EInsufficientFunds);
    assert!(donation_request.is_funded == false, ENotEnoughVotes);

    let total_amount = donation_request.vault.balance;

    donation_request.is_funded = true;
    donation_request.vault.balance = 0;

    event::emit(FundsReleased {
        request_id: donation_request.request_id,
        total_amount,
    });

    transfer::public_transfer(donation_request.organization, total_amount);
}


public fun get_donation_request(request_id: ID, ctx: &mut TxContext): DonationRequest {
    let donation_request = object::get(request_id);
    assert!(donation_request.is_some(), ENotOrganization);
    donation_request.unwrap()
}

public fun get_vault(vault_id: UID, ctx: &mut TxContext): Vault {
    let vault = object::get(vault_id);
    assert!(vault.is_some(), ENotOrganization);
    vault.unwrap()
}

public fun get_donors(donation_request: &DonationRequest): vector<address> {
    donation_request.donors
}

public fun get_votes(donation_request: &DonationRequest): vector<address> {
    donation_request.votes
}

public fun get_balance(vault: &Vault): u64 {
    vault.balance
}

public fun get_organization(donation_request: &DonationRequest): address {
    donation_request.organization
}

public fun get_target_amount(donation_request: &DonationRequest): u64 {
    donation_request.target_amount
}

public fun get_metadata(donation_request: &DonationRequest): vector<u8> {
    donation_request.metadata
}

public fun get_request_id(donation_request: &DonationRequest): ID {
    donation_request.request_id
}

public fun get_vault_address(vault: &Vault): address {
    vault.address
}