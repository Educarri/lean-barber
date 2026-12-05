import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  await prisma.service.createMany({
    data: [
      {
        name: 'Corte Clásico / Fade',
        description: 'Corte a tijera y/o máquina con degradé de precisión, lavado y styling.',
        price: 12000.00,
        duration: 45,
        imageUrl: '/images/services/corte.jpg',
      },
      {
        name: 'Barba & Toalla Caliente',
        description: 'Perfilado con navaja, recorte de barba, toalla caliente y aceite hidratante.',
        price: 8000.00,
        duration: 30,
        imageUrl: '/images/services/barba.jpg',
      },
      {
        name: 'Corte + Barba Completo',
        description: 'Combo completo de corte personalizado y perfilado de barba con ritual de toalla caliente.',
        price: 18000.00,
        duration: 60,
        imageUrl: '/images/services/corte_y_barba.jpg',
      },
      {
        name: 'Perfilado de Cejas',
        description: 'Limpieza y definición natural de cejas a navaja o tijera.',
        price: 4000.00,
        duration: 15,
      }
    ]
  })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
