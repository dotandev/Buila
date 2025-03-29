import { publishPackage } from '../sui-utils';

import { Transaction } from "@mysten/sui/transactions";

const tx = new Transaction();
tx.setGasBudget(500000000);  

(async () => {
	await publishPackage({
		packagePath: __dirname + '/../../contracts/competitions',
		network: 'devnet',
		exportFileName: 'competition-contract',
	});
})();
