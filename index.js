const express = require ('express')
const app = express()
const{inventarioHATEOAS, obtenerInventario, obtenerJoyasConFiltros} = require('./joyas')

app.listen(3008, console.log("Servidor funcionando"));

app.get('/joyas', async (req, res )=>{
    try {
        const queryString = req.query
        const joyas = await obtenerInventario(queryString)
        const HATEOAS = inventarioHATEOAS(joyas)
        res.json(HATEOAS)
    } catch (error) {
        console.error("Error al obtener joyas:", error)
        res.status(500).json({ error: "Error interno del servidor" })
    }
});

app.get('/joyas/filtros', async (req, res) =>{
    try {
        const queryString = req.query
        const joyas = await obtenerJoyasConFiltros(queryString)
        res.json(joyas)
    } catch (error) {
        console.error("Error al obtener joyas con filtros:", error)
        res.status(500).json({ error: "Error interno del servidor" })
    }
});