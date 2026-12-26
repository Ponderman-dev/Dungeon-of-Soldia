// THE PLAYER'S WALLET (no Phaser; docs/systems/seeker.md). The save only keeps its public ADDRESS, nothing secret.
// NO REAL WALLET YET: test builds connect the pretend one in data/seeker.json (docs/seeker-plan.md step 3).
export const walletOf = (progress) => (progress && progress.wallet) || '';

// A Solana address: 32 to 44 letters / digits without the look-alikes 0, O, I, l. Anything else = no wallet.
export const cleanAddress = (v) => (typeof v === 'string' && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(v) ? v : '');

export const shortAddress = (a) => (a ? `${a.slice(0, 4)}...${a.slice(-4)}` : '');

// `seeker` = the Genesis Token was found in this wallet: the perks belong to the wallet, so they come and go with it.
export function connectWallet(progress, address, seeker = false) {
  const a = cleanAddress(address);
  if (!a) return false;
  progress.wallet = a;
  progress.seeker = seeker === true;
  return true;
}

export function disconnectWallet(progress) {
  progress.wallet = '';
  progress.seeker = false;
}
