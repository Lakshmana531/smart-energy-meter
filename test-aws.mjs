import { IoTDataPlaneClient, PublishCommand } from "@aws-sdk/client-iot-data-plane";
import fs from "fs";

const envStr = fs.readFileSync(".env.local", "utf-8");
const env = Object.fromEntries(
  envStr.split('\n')
    .filter(line => line && !line.startsWith('#'))
    .map(line => {
      const splitIndex = line.indexOf('=');
      if (splitIndex === -1) return null;
      const key = line.substring(0, splitIndex);
      const val = line.substring(splitIndex + 1).replace(/"/g, '').trim();
      return [key, val];
    })
    .filter(Boolean)
);

const client = new IoTDataPlaneClient({
  region: env.AWS_REGION,
  endpoint: `https://${env.AWS_IOT_ENDPOINT}`,
  credentials: {
    accessKeyId: env.AWS_ACCESS_KEY_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
  },
});

async function testConnection() {
  console.log("Testing connection to AWS IoT Core...");
  try {
    const command = new PublishCommand({
      topic: "test/connection",
      payload: Buffer.from(JSON.stringify({ message: "Hello from Next.js project!" })),
      qos: 1
    });
    await client.send(command);
    console.log("✅ SUCCESS: Successfully authenticated and published a test message to AWS IoT Core!");
  } catch (err) {
    console.error("❌ FAILED: Could not connect to AWS IoT Core.");
    console.error(err.message);
  }
}

testConnection();
