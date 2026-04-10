const axios = require('axios');

async function test() {
  try {
    const res = await axios.get('http://localhost:5000/api/master/tenants', {
        headers: { Authorization: "Bearer " + process.env.OWNER_TOKEN } // I dont have owner token
    });
    console.log(res.data);
  } catch(e) {
    console.error(e.response ? e.response.data : e.message);
  }
}
test();
