
const app = require("./app");

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`CVWise AI server running on port ${PORT}`);
});
