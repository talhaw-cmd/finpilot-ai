const {env}=require("./config/env");
const {initFirebase}=require("./config/firebase");
const app=require("./app");
try {
 initFirebase();
 const server=app.listen(env.port,()=>console.log(`FinPilot AI API listening on port ${env.port} (${env.nodeEnv})`));
 const shutdown=signal=>{console.log(`${signal} received; shutting down.`);server.close(()=>process.exit(0));setTimeout(()=>process.exit(1),10000).unref();};
 process.on("SIGTERM",()=>shutdown("SIGTERM"));
 process.on("SIGINT",()=>shutdown("SIGINT"));
} catch(err) {
 console.error("Startup failed:",err.message);
 process.exit(1);
}
