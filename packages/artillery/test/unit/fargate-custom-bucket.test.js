const { test } = require('tap');

const PlatformECS = require('../../lib/platform/aws-ecs/ecs');
const { getBucketName } = require('../../lib/platform/aws-ecs/legacy/util');

const basePlatformOpts = {
  testRunId: 'tunit',
  region: 'us-east-1',
  taskRoleName: 'artilleryio-ecs-worker-role'
};

test('PlatformECS stores the user-provided bucket from --bucket', async (t) => {
  const ecs = new PlatformECS(
    null,
    null,
    {},
    { ...basePlatformOpts, bucket: 'my-existing-bucket' }
  );

  t.equal(
    ecs.bucketName,
    'my-existing-bucket',
    'bucketName should be set from platformOpts.bucket'
  );
});

test('PlatformECS leaves bucketName undefined when --bucket is not given', async (t) => {
  const ecs = new PlatformECS(null, null, {}, { ...basePlatformOpts });

  t.equal(
    ecs.bucketName,
    undefined,
    'bucketName should be undefined so init() falls back to the managed bucket'
  );
});

test('getBucketName honors ARTILLERY_S3_BUCKET (set by --bucket)', async (t) => {
  const original = process.env.ARTILLERY_S3_BUCKET;
  t.teardown(() => {
    if (typeof original === 'undefined') {
      delete process.env.ARTILLERY_S3_BUCKET;
    } else {
      process.env.ARTILLERY_S3_BUCKET = original;
    }
  });

  process.env.ARTILLERY_S3_BUCKET = 'my-existing-bucket';
  const bucketName = await getBucketName();

  t.equal(
    bucketName,
    'my-existing-bucket',
    'getBucketName should return the custom bucket without computing the default name'
  );
});
