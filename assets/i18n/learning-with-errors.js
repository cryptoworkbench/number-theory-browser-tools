/* assets/i18n/learning-with-errors.js — the 'lwe' namespace: every
   user-visible string of the Learning With Errors tool (title/heading,
   lede, intro, parameter labels and buttons, the "equations under the
   hood" overview, the key-generation, encryption and decryption steps,
   the decryption banners, the clock legend and the footer).

   English only for now: this tool was added English-first, like every
   new feature on this site. Every key below exists only in the `en`
   block; NT.i18n falls back to English for the other thirty languages.
   A later catch-up pass translates all keys of this file.

   Pure notation (s, A, e, b, r, u, v, d, μ, ⟨u, s⟩, ⌊q/2⌋, the "mod q"
   assembly of every formula line and the clock's 0, q/4, q/2, 3q/4 labels)
   is built in the page script and carries no dictionary key.

   Classic script, IIFE, "use strict" — its only statement is
   NT.i18n.register(...). Must load after assets/nt-i18n.js and
   assets/i18n/site.js, before the page's own inline <script>.
*/
(function () {
  "use strict";

  NT.i18n.register('lwe', {
    en: {
      heading: 'Regev LWE',
      lede: 'Regev LWE is short for Regev’s Learning With Errors encryption: the public-key scheme Oded Regev built in 2005 on the Learning With Errors (LWE) problem, which asks you to solve linear equations whose answers have been nudged by small random errors. Here you encrypt one ASCII character with lattice-based, post-quantum public-key cryptography: a public key of eight noisy linear equations, one ciphertext per bit, and a clock that shows why the noise never gets in the way.',

      introHeading: 'Equations that cannot be solved',
      introP1: 'Give anyone eight linear equations with a few unknowns and they solve them in seconds by elimination. Now nudge every right-hand side by a small random error and work modulo q. The system is overdetermined and no longer consistent: no choice of unknowns satisfies all eight equations exactly, and elimination amplifies the errors until the answer is garbage. Recovering the secret from noisy equations like these is the Learning With Errors problem, and in high dimensions no known algorithm, classical or quantum, solves it efficiently.',
      introP2: 'Alice keeps the secret s and the errors to herself and publishes only the noisy equations. Bob encrypts each bit by adding up a random handful of the published equations, and adds half the modulus when the bit is 1. Only Alice, who knows s, can strip the equations away again: what is left is a little noise, plus either nothing or half the modulus.',
      introEqHeading: 'The eight equations of this page',
      introEqNote: 'The unknowns are {0}. Alice’s secret is {1}; every equation is true only up to a small error, hence the ≈ sign. Alice’s published equations are exactly these eight.',
      introNote: 'Here n is only 2, 3 or 4 so you can follow every number; real schemes such as ML-KEM (Kyber) use hundreds of unknowns.',

      paramsHeading: 'Parameters',
      nLabel: 'Unknowns per equation n',
      qLabel: 'Modulus q',
      eLabel: 'Error bound E',
      eHint: 'each error is drawn at random from −{0} … {0}',
      charLabel: 'Plain ASCII character',
      randomChar: 'Random character',
      randomizeAll: 'Randomize everything',
      newSecret: 'New secret s',
      newMatrix: 'New matrix A',
      newErrors: 'New errors e',
      newSubsets: 'New subsets',
      errNotAscii: 'Type one printable ASCII character (space to ~, codes 32 to 126).',
      safeNote: 'The noise in one ciphertext is at most 8 · E = {0}, below q/4 = {1}: every bit always decrypts correctly.',
      unsafeNote: 'The noise in one ciphertext can reach 8 · E = {0}, which is not below q/4 = {1}: some bits may decrypt wrongly. Watch for red bits.',

      overviewHeading: 'The equations under the hood',
      'ov.keygen': 'Key generation (Alice)',
      'ov.encrypt': 'Encrypt one bit μ (Bob)',
      'ov.decrypt': 'Decrypt (Alice)',
      'ov.why': 'Why it works',
      'ov.secretDesc': 'secret key: n random unknowns, kept private',
      'ov.matrixDesc': 'eight random rows of n coefficients, public',
      'ov.errorDesc': 'eight small random errors, private',
      'ov.bDesc': 'noisy right-hand sides; the public key is (A, b)',
      'ov.rDesc': 'Bob picks a random subset of the eight equations',
      'ov.uDesc': 'the sum of the chosen rows of A',
      'ov.vDesc': 'the sum of the chosen right-hand sides, plus half the modulus if μ = 1',
      'ov.dDesc': 'the s-terms cancel; only the chosen errors and μ · ⌊q/2⌋ remain',
      'ov.ruleDesc': 'closer to q/2 than to 0 means 1, otherwise 0',
      'ov.whyDesc': 'at most eight errors of size E add up to at most 8E; while 8E < q/4 the noise can never push d across the boundary',

      keygenHeading: 'Step 1 · Alice makes her keys',
      keygenSub: 'eight equations in n unknowns, each nudged by a small error',
      privateLabel: "Alice's private key",
      publicLabel: "Alice's public key: eight noisy equations",
      showSecrets: "Show Alice's secrets in the table",
      'th.eq': 'Public equation',
      'th.exact': 'exact A·s mod q',
      'th.err': 'error eᵢ',
      'th.b': 'published bᵢ',
      keygenNote: 'Without the errors, any n of these equations would give s away by elimination. With them, the eight equations contradict each other just slightly, and that is all it takes.',

      encHeading: 'Step 2 · Bob encrypts the byte',
      encSub: 'one ciphertext (u, v) per bit, each from a random subset of the eight equations',
      byteLine: '“{0}” is ASCII {1}, which is {2} in binary.',
      subsetHeading: 'Which equations Bob adds up for each bit',
      subsetHint: 'Each row is one bit of the byte; a filled square means that equation goes into the sum. Click a row to see its arithmetic.',
      ctHeading: 'The eight ciphertexts Bob sends',
      'th.bit': 'bit',
      'th.rows': 'equations added',
      detailHeading: 'Bit {0} in detail',
      detailMu1: 'μ = 1, so Bob adds ⌊q/2⌋ = {0} to v.',
      detailMu0: 'μ = 0, so Bob adds nothing to v.',

      decHeading: 'Step 3 · Alice decrypts',
      decSub: 'subtract ⟨u, s⟩ and see where v lands on the mod-q clock',
      zone0: '{0} near 0: bit 0',
      zone1: '{0} near q/2: bit 1',
      landed: '{0} earlier bits',
      recoveredLabel: 'Recovered byte',
      unprintable: 'not printable',
      bannerIdle: 'Press Play to watch Alice decrypt the eight ciphertexts, one bit at a time.',
      bannerShowV: 'Bit {0}: the ciphertext’s v = {1} sits somewhere on the clock. On its own it says nothing.',
      bannerSubtract: 'Bit {0}: Alice turns the clock back by ⟨u, s⟩ = {1} and lands on d = {2}.',
      bannerDecide0: 'Bit {0}: d = {1} is only {2} away from 0. That is just noise, so the bit is 0.',
      bannerDecide1: 'Bit {0}: d = {1} is {2} away from q/2: half the clock plus noise, so the bit is 1.',
      bannerWrong: 'Bit {0}: the noise {1} pushed d = {2} into the wrong half. This bit decrypts wrongly!',
      bannerDone: 'All eight bits recovered: {0} is ASCII {1}, the character “{2}”.',
      bannerDoneWrong: 'Alice decrypted {0} (ASCII {1}), but Bob sent {2}: the noise was too large for this q.',

      footer: 'Learning With Errors demo with toy parameters, for education only. Real lattice cryptography uses hundreds of dimensions.',
      pillPostQuantum: 'post-quantum',
      pillRegev: 'Regev encryption',
      pillModQ: 'mod q arithmetic'
    }
  });
})();
