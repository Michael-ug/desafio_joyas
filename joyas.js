const { Pool } = require ("pg")
const format = require ("pg-format")

const pool = new Pool ({
    user: "postgres",
    host:"127.0.0.1",
    database: "joyas",
    password: "1234",
    port: 5432, 
    allowExitOnIdle: true
});

const inventarioHATEOAS = (inventario) => {
    const results = inventario.map((i) => {
        return {
            name: i.nombre,
            category: i.categoria,
            metal: i.metal,
            stock: i.stock,
            price: i.precio,
            href: `inventario/joyas/${i.id}`
        }
    }).slice(0, 4)
    const total = inventario.length
    const HATEOAS = {
        total,
        results
    }
    return HATEOAS
};

const obtenerInventario =async ({ limits = 10, order_by = "id_ASC", page = 1}) =>{
        try{
            const [campo, direccion]= order_by.split("_")
            const offset = (page - 1) * limits
            const consulta = format("SELECT * FROM inventario ORDER BY %s %s LIMIT %s OFFSET %s", campo, direccion, limits, offset)
            const {rows: inventario } = await pool.query(consulta)
            console.log("Inventario obtenido")
            return inventario
        } catch (error) {
            console.error("Error al obtener inventario:", error)
            throw error
        }
};

const obtenerJoyasConFiltros = async ({categoria, metal, precio_min, precio_max, stock_min, stock_max}) =>{
    try {
        let filtros = []
        const values = []
        const agregarFiltro = (campo, comparador, valor) => {
            values.push(valor)
            filtros.push(`${campo} ${comparador} $${values.length}`)
        }
        if (categoria) agregarFiltro("categoria", "=", categoria)
        if (metal) agregarFiltro("metal", "=", metal)
        if (precio_min) agregarFiltro("precio", ">=", precio_min)
        if (precio_max) agregarFiltro("precio", "<=", precio_max)
        if (stock_min) agregarFiltro("stock", ">=", stock_min)
    if (stock_max) agregarFiltro("stock", "<=", stock_max)
        let consulta = "SELECT * FROM inventario"
        if (filtros.length > 0) {
            filtros = filtros.join(" AND ")
            consulta += ` WHERE ${filtros}`
        }
        const {rows: joyas} = await pool.query(consulta, values)
        console.log("Joyas obtenidas con filtros")
        return joyas
    } catch (error) {
        console.error("Error al obtener joyas con filtros:", error)
        throw error
    }
}


module.exports = {inventarioHATEOAS, obtenerInventario, obtenerJoyasConFiltros}