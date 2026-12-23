/**
 * The release of the cops command line the pages describe and install. This is the one place it is written:
 * the copy reads it, and CI downloads this release and checks every command, flag and printed line the pages
 * show against it (test/cli-contract.test.ts). When cops is released again, move it here, run the test, and
 * change what it says is no longer true.
 */
export const COPS_VERSION = "v1.0.0-rc.4"
