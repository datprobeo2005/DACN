async function run() {
  const models = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyAoVZQXV4ld__KxURpJu4SoTde2AEQq1p8`);
  const data = await models.json();
  console.log(data.models?.map(m => m.name));
}
run();
