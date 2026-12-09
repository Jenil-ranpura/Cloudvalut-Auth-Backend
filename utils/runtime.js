// The runtime floor is not cosmetic. Mongoose 9 loads a connection-string
// parser that throws while evaluating on Node < 20.19, so an older runtime dies
// with an unrelated "Cannot read properties of undefined (reading 'get')" trace
// long before it can say anything useful about what is wrong.
const MINIMUM_NODE_VERSION = [20, 19, 0];

const parseVersion = (version) =>
    version
        .replace(/^v/, "")
        .split(".")
        .map((part) => Number.parseInt(part, 10));

export const isSupportedNode = (version = process.versions.node) => {
    const parts = parseVersion(version);

    for (let index = 0; index < MINIMUM_NODE_VERSION.length; index += 1) {
        const running = parts[index] ?? 0;

        if (running !== MINIMUM_NODE_VERSION[index]) {
            return running > MINIMUM_NODE_VERSION[index];
        }
    }

    return true;
};

// Deliberately an import side effect: this module must be imported before
// anything that pulls in Mongoose, so the check happens before the dependency
// graph gets a chance to crash on its own terms.
if (!isSupportedNode()) {
    console.error(
        `Cloudvalut requires Node.js >= ${MINIMUM_NODE_VERSION.join(".")} ` +
            `but is running ${process.versions.node}. Mongoose 9 cannot load ` +
            "on older runtimes, so the service will not start."
    );

    process.exit(1);
}
