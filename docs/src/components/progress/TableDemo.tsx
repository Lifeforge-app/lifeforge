import {
  Box,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHeader,
  TableHeaderCell,
  TableRow
} from '@lifeforge/ui'

const PRODUCTS = [
  {
    category: 'Electronics',
    id: 'keyboard',
    name: 'Mechanical keyboard',
    price: '450.00',
    status: 'In stock',
    stock: 24
  },
  {
    category: 'Electronics',
    id: 'mouse',
    name: 'Wireless mouse',
    price: '120.00',
    status: 'Out of stock',
    stock: 0
  },
  {
    category: 'Home',
    id: 'lamp',
    name: 'Desk lamp',
    price: '89.00',
    status: 'In stock',
    stock: 12
  },
  {
    category: 'Stationery',
    id: 'notebook',
    name: 'Notebook set',
    price: '32.00',
    status: 'In stock',
    stock: 58
  },
  {
    category: 'Furniture',
    id: 'chair',
    name: 'Office chair',
    price: '899.00',
    status: 'Low stock',
    stock: 3
  },
  {
    category: 'Electronics',
    id: 'hub',
    name: 'USB-C hub',
    price: '159.00',
    status: 'In stock',
    stock: 8
  }
]

function statusColor(status: string) {
  if (status === 'Out of stock') return 'rose-600'
  if (status === 'Low stock') return 'amber-600'

  return 'emerald-600'
}

export default function TableDemo() {
  return (
    <Box overflowX="auto" width="100%">
      <Table width="100%">
        <TableHeader>
          <TableRow>
            <TableHeaderCell align="left">Product</TableHeaderCell>
            <TableHeaderCell>Category</TableHeaderCell>
            <TableHeaderCell>Price</TableHeaderCell>
            <TableHeaderCell>Stock</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {PRODUCTS.map(product => (
            <TableRow
              key={product.id}
              bg={
                product.status === 'Low stock'
                  ? { base: 'amber-100', dark: 'amber-900' }
                  : undefined
              }
            >
              <TableCell>{product.name}</TableCell>
              <TableCell>{product.category}</TableCell>
              <TableCell align="right">{product.price}</TableCell>
              <TableCell align="right">{product.stock}</TableCell>
              <TableCell align="right" color={statusColor(product.status)}>
                {product.status}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Total</TableCell>
            <TableCell />
            <TableCell align="right">1,749.00</TableCell>
            <TableCell align="right">105</TableCell>
            <TableCell />
          </TableRow>
        </TableFooter>
        <TableCaption>
          Low-stock products are highlighted with a custom background that opts
          out of striping.
        </TableCaption>
      </Table>
    </Box>
  )
}
