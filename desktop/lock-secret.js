/* Stack Studio's own lock secret (unique to Stack Studio - vedafem has a different one).
 * Read by ownerlock.js in the program and by tools/make_licence.py (owner only, never packed). */
'use strict';
module.exports = Buffer.from('21982f767c45e3aa164b9854489670357b85956f40b37e0b9d6b8d8ebffc1812', 'hex');
