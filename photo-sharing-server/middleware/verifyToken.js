const jwt = require("jsonwebtoken");

function verifyToken(req, res, next) {
  const token = req.headers.authorization || (req.query.token ? "Bearer " + req.query.token : "");

  if (!token) {
    return res.status(401).send("Chua dang nhap");
  }

  jwt.verify(token.split(" ")[1], process.env.JWT_SECRET, function (error, decoded) {
    if (error) {
      return res.status(401).send("Token khong hop le");
    }

    req.user = decoded.user;
    next();
  });
}

module.exports = verifyToken;
