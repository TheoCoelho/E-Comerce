const express = require('express');
const port = 3000;
const app = express();
app.set('view engine', 'hbs');
const session = require('express-session');
const path = require('path')
app.use(session({
    secret: 'caio theo mp é nois',
    resave:false,
    saveUninitialized:false,
    cookie: {
        maxAge: 365*24*3600,
        httpOnly : true
}
}));

console.log(path.join(__dirname, "public"));

app.use("/public",express.static(path.join(__dirname, "public")));

app.get('/', (req, res) => {
res.render("index");
});
let produtos = [
{id:0, nome: 'Cachaça Claudionor', preco: 'R$ 90,00'},
{id:1, nome: 'Carne seca', preco: 'R$ 55,00 (kg)'}
];
app.get('/produto', (req, res) => {
let id = req.query.id;
res.render('produto', {produto: produtos[id]});
})

app.get('/login')


app.listen(port, () =>
console.log(`Aplicação web rodando em http://localhost:${port}`));