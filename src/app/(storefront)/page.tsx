import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import { LandingAnimations } from '@/components/storefront/landing-animations';
import { LandingQuickAdd } from '@/components/storefront/landing-quick-add';
import { NewsletterForm } from '@/components/storefront/newsletter-form';

export const revalidate = 60;

export default async function StorefrontHomePage() {
  let dbProducts: any[] = [];
  let dbCategories: any[] = [];

  try {
    const [fetchedProducts, fetchedCategories] = await Promise.all([
      prisma.product.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { createdAt: 'desc' },
        take: 8,
        include: {
          category: true,
          images: { orderBy: { displayOrder: 'asc' } },
        },
      }),
      prisma.category.findMany({
        where: {
          showInShopByFit: true,
          NOT: {
            slug: {
              in: ['vintage-cameras', 'vintage'],
            },
          },
        },
        take: 3,
      }),
    ]);

    dbProducts = fetchedProducts;
    dbCategories = fetchedCategories;
  } catch (error) {
    console.error('Error querying database for storefront home:', error);
  }

  // Curated category items fallback if database categories not yet seeded or configured
  const fitCategories = dbCategories.length > 0 ? dbCategories.map((cat, idx) => ({
    name: cat.name,
    slug: cat.slug,
    img: cat.posterUrl || (idx === 0
      ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuD9IL0sS6_ldSqdJsu2a-eeTPiFFcvQJaoSXhRpa_sBw2xOYJWvXx4T40Sm0FU3ZnyLkSwIsGSwguBmaa7Udy_vLk8UdRW4f3HkGVFeBn568a-cK8sUU2b0t9Mb0hUTvR8UajHmY89O-lDjKsaedfRvD80dzo6rsO3Jgb3EjdEEd9EvNVEhFD7I0cm-6onYfl5RhBbUvTPahaSq8x7ovcQdmTFXPjIarR2g8czo_eAutdxdBsgrbTRULCu2gIV45lE0A37OObPNJpc'
      : idx === 1
        ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuCu_wm2zeLvKQR4zweK7kfdmOqAwgSSC-KeaApj8Y3s3aeDYAVYkBnGFtcZoYnkXpiPnM-Z_MtOcKNiTUYRkMxOXMT635PMddK9R02TC92eSTytyCJA7eZ3AJeyJs-LkiiX0wpynt2R_owGqtGy1giy-oEJzqGaxyzoxMjAEGLj_sPHVEZX_wYjfRuWwFz3Bo82kuLYQnG9Ct2wAOXTVTh_v9JRQpSuvrdWIBZE4Va2iEIyNQxDmDnWkWN__mGZBxZeAzn_OLP3ZVs'
        : 'https://lh3.googleusercontent.com/aida-public/AB6AXuBLvGM1E38oHS7Qal8NC19LrdUjxEv0TuaDqIWgLsel-7RdB3GrLYwG52vdMP13vOSr9-wEYuN5jMf6e4pNVF8L-OGMjCupu-THHbsYwAUD-Tq2FHBxBGs1Qppg2EJuoRrb-9pbsvSwp_Wh6IwY3Aj9PirA8n3VEXBb2xAlmTTIclb_syNXczxDw6FjrnN95RXLDQrNsxQdfm8XlW_NQv6lyBCLFYXX199ef35v6lSVj7JGUAwwI5KFyHC5FHqOzPgTKBfGkWbD338'),
    desc: idx === 0
      ? 'Short cropped, wide body.'
      : idx === 1
        ? 'The classic proportions.'
        : 'Dropped shoulders, effortless drape.',
  })) : [
    {
      name: 'Boxy',
      slug: 'heavyweight-crewneck',
      img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD9IL0sS6_ldSqdJsu2a-eeTPiFFcvQJaoSXhRpa_sBw2xOYJWvXx4T40Sm0FU3ZnyLkSwIsGSwguBmaa7Udy_vLk8UdRW4f3HkGVFeBn568a-cK8sUU2b0t9Mb0hUTvR8UajHmY89O-lDjKsaedfRvD80dzo6rsO3Jgb3EjdEEd9EvNVEhFD7I0cm-6onYfl5RhBbUvTPahaSq8x7ovcQdmTFXPjIarR2g8czo_eAutdxdBsgrbTRULCu2gIV45lE0A37OObPNJpc',
      desc: 'Short cropped, wide body.',
    },
    {
      name: 'Regular',
      slug: 'plain-tees',
      img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCu_wm2zeLvKQR4zweK7kfdmOqAwgSSC-KeaApj8Y3s3aeDYAVYkBnGFtcZoYnkXpiPnM-Z_MtOcKNiTUYRkMxOXMT635PMddK9R02TC92eSTytyCJA7eZ3AJeyJs-LkiiX0wpynt2R_owGqtGy1giy-oEJzqGaxyzoxMjAEGLj_sPHVEZX_wYjfRuWwFz3Bo82kuLYQnG9Ct2wAOXTVTh_v9JRQpSuvrdWIBZE4Va2iEIyNQxDmDnWkWN__mGZBxZeAzn_OLP3ZVs',
      desc: 'The classic proportions.',
    },
    {
      name: 'Oversized',
      slug: 'oversized-fits',
      img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBLvGM1E38oHS7Qal8NC19LrdUjxEv0TuaDqIWgLsel-7RdB3GrLYwG52vdMP13vOSr9-wEYuN5jMf6e4pNVF8L-OGMjCupu-THHbsYwAUD-Tq2FHBxBGs1Qppg2EJuoRrb-9pbsvSwp_Wh6IwY3Aj9PirA8n3VEXBb2xAlmTTIclb_syNXczxDw6FjrnN95RXLDQrNsxQdfm8XlW_NQv6lyBCLFYXX199ef35v6lSVj7JGUAwwI5KFyHC5FHqOzPgTKBfGkWbD338',
      desc: 'Dropped shoulders, effortless drape.',
    },
  ];

  // Default product list if database has zero published products
  const displayProducts = dbProducts.length > 0 ? dbProducts : [
    {
      id: 'tee-01',
      slug: 'hobby-tee-bone',
      title: 'Hobby Tee / Bone',
      basePrice: 1499,
      discountPrice: null,
      stockQuantity: 42,
      images: [
        { url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAcCwEY6QtBVx3BXys2cdgq2RlMXUFR1KVBGQTDnR13tHtt4PtUgFnA23bdaptNMWtxPHN7dRyH_1lIZqwrLf_YdZoQaCB4A9I1dM54ZAwDVpzIlLH6Bz0YOGf0FSdqJa0MWp0eUCPw47MPPOfEzm6KHVy2yBiz8fiu8n-P86bC8429vDRuzoYXzrYk7UsqQMVXcDYQvjCk6-MtxJ67ahReMTGDNJ-FXb5dzh0y7CVENPlemgf18lLz_XPuX7qyYmfDd_pjwP8EexE' },
      ],
      colors: ['#EAE7E1', '#1B1B1B'],
    },
    {
      id: 'tee-02',
      slug: 'classic-crew-graphite',
      title: 'Classic Crew / Graphite',
      basePrice: 1699,
      discountPrice: null,
      stockQuantity: 28,
      images: [
        { url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAVczWmil-8gq3N_7WxoRpjFB0hNj07ANnb2Alu3AiRIK4kKodT_hE_V0DyzzVGV92LjLeX25d4qJlZh-fEC8FkicmD0h0RIjPmNhJZ6Gs0-NqCZiD9I1wGbbv4oPlI1FkOwyO86usnqe3dz5WSlHudrFA7qXs7kyKdzB7re7FauMAFwEVGDcpo7ZzgtHfXLKvv17KDmHKkrhPbQ__So1TEtRVAkOFZ8FOMcQX_ASZP4LxYykX-cN8jNnATj8D0g12sgaQR4kb4Qk4' },
      ],
      colors: ['#1B1B1B', '#3D3D3D'],
    },
    {
      id: 'tee-03',
      slug: 'boxy-fit-sage',
      title: 'Boxy Fit / Sage',
      basePrice: 1599,
      discountPrice: null,
      stockQuantity: 19,
      images: [
        { url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA6ddsK6NhUO7E7_DqpzedXo03t0Ceo3rKpNbo7EnRDba0kvlu-xKG4UtStaOvuNe0r_Yfjkw85kSxgRRzWV_Bw5nufXWwkha8TH8w8i6WfTvGCKb8rXIKRRjxUqnquMayHaDJyRExDgg_Ts8rPcRsP0IfwFBc6Yj9o3XZeeEMqoeBGn81HzMv9GcaFFrSFtJqp3y8r6pk78ZtWPXYlUbQ47RIum5ltVy8410da0Es_0n1FwjTs0QtsNoQy9Lhln7Tivr4yzStdkY0' },
      ],
      colors: ['#708272', '#EAE7E1'],
    },
    {
      id: 'tee-04',
      slug: 'standard-tee-navy',
      title: 'Standard Tee / Navy',
      basePrice: 1499,
      discountPrice: null,
      stockQuantity: 55,
      images: [
        { url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD8Bf_pz-eKbZ9HS3v-UDEUfxJtZcvWrM_WjlLH1XOE3Ml8agJ8jBLy-ab6RUF6bhNxSAUWs7vFdCS7EHbzAA4hnvZqwwSSvKzI7STVDsDnkLkQ9_GHIjoYYEOxlfjFPSDxabKK4kh5S8QpaNl6Nhz1SYD5kcs1ISUF6nN_0wgvzHeechvX5x0SPKIGIWPSsDI4-12ZAPtXjxsm9WW7q0NATxAwVeeVhaCLpY40iR0iRD8ezGnLKFDPYwF67R8y3Vmqz3AOGqlKL_4' },
      ],
      colors: ['#2B2D42', '#1B1B1B'],
    },
  ];

  return (
    <LandingAnimations>
      <div className="font-body text-on-background selection:bg-accent selection:text-white">
        {/* Hero Section */}
        <section className="relative h-[90vh] md:h-screen w-full overflow-hidden bg-[#E2D8C9]">
          <div className="absolute inset-0 z-0 md:flex md:justify-end">
            <div className="relative w-full h-full md:w-auto md:h-full md:aspect-square">
              <Image
                id="hero-bg"
                src="/assest/BackgrounImage.png"
                alt="OldHobby Hero Model"
                fill
                priority
                className="object-cover object-[80%_0%] md:object-center transition-transform duration-[2000ms] scale-105"
              />
            </div>
          </div>
          <div className="relative z-20 flex flex-col justify-center h-full px-6 md:px-margin-desktop w-full max-w-container-max mx-auto pt-20">
            <div
              id="hero-content"
              className="max-w-2xl opacity-0 translate-y-8 transition-all duration-1000 ease-out"
            >
              <span className="font-label text-[10px] uppercase tracking-[0.5em] text-[#264e3d] mb-6 block font-semibold">
                Series 01 / Essentials
              </span>
              <h1 className="font-display text-5xl md:text-8xl leading-[0.9] tracking-tight mb-8">
                Wear Your <br />
                <span className="italic font-light text-primary">Identity.</span>
              </h1>
              <p className="font-body text-base md:text-lg text-secondary mb-12 max-w-md font-light leading-relaxed">
                Crafted with architectural precision. Our signature heavyweight cotton is designed for those who value quiet luxury and material permanence.
              </p>
              <div className="flex flex-wrap gap-8 items-center">
                <Link
                  href="/products"
                  className="bg-primary text-white px-12 py-5 font-label text-[11px] uppercase tracking-[0.3em] hover:bg-[#264e3d] transition-all duration-500 rounded text-center font-semibold"
                >
                  Explore Shop
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Elevated Value Propositions */}
        <section className="py-24 md:py-32 bg-background border-b border-primary/5">
          <div className="max-w-container-max mx-auto px-6 md:px-margin-desktop">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-primary/5 border border-primary/5 rounded-[32px] overflow-hidden shadow-[0_4px_30px_-5px_rgba(0,0,0,0.02)] hover:shadow-[0_24px_50px_-15px_rgba(38,78,61,0.06)] transition-all duration-700">
              {/* Prop 1 */}
              <div className="bg-background p-12 group hover:bg-gradient-to-br hover:from-white hover:to-surface-container-low transition-all duration-700 flex flex-col justify-between min-h-[300px] cursor-pointer">
                <div>
                  <span className="material-symbols-outlined text-[#264e3d] mb-8 text-3xl font-light block transition-all duration-700 ease-out group-hover:rotate-[360deg] group-hover:scale-125 group-hover:text-primary">
                    verified
                  </span>
                  <h3 className="font-display text-xl text-primary mb-4 font-normal transition-all duration-500 group-hover:translate-x-1">
                    400 GSM Cotton
                  </h3>
                  <p className="font-body text-[13px] text-secondary leading-relaxed font-light transition-colors duration-500 group-hover:text-primary">
                    Industrial strength durability with a cashmere-like handfeel.
                  </p>
                </div>
                <div className="mt-6 w-8 group-hover:w-full h-[2px] bg-[#264e3d]/20 group-hover:bg-[#264e3d] transition-all duration-700 rounded-full" />
              </div>

              {/* Prop 2 */}
              <div className="bg-background p-12 group hover:bg-gradient-to-br hover:from-white hover:to-surface-container-low transition-all duration-700 flex flex-col justify-between min-h-[300px] cursor-pointer">
                <div>
                  <span className="material-symbols-outlined text-[#264e3d] mb-8 text-3xl font-light block transition-all duration-700 ease-out group-hover:rotate-[360deg] group-hover:scale-125 group-hover:text-primary">
                    architecture
                  </span>
                  <h3 className="font-display text-xl text-primary mb-4 font-normal transition-all duration-500 group-hover:translate-x-1">
                    Architectural Fit
                  </h3>
                  <p className="font-body text-[13px] text-secondary leading-relaxed font-light transition-colors duration-500 group-hover:text-primary">
                    Drafted to complement the natural silhouette while maintaining structure.
                  </p>
                </div>
                <div className="mt-6 w-8 group-hover:w-full h-[2px] bg-[#264e3d]/20 group-hover:bg-[#264e3d] transition-all duration-700 rounded-full" />
              </div>

              {/* Prop 3 */}
              <div className="bg-background p-12 group hover:bg-gradient-to-br hover:from-white hover:to-surface-container-low transition-all duration-700 flex flex-col justify-between min-h-[300px] cursor-pointer">
                <div>
                  <span className="material-symbols-outlined text-[#264e3d] mb-8 text-3xl font-light block transition-all duration-700 ease-out group-hover:rotate-[360deg] group-hover:scale-125 group-hover:text-primary">
                    eco
                  </span>
                  <h3 className="font-display text-xl text-primary mb-4 font-normal transition-all duration-500 group-hover:translate-x-1">
                    Conscious Origin
                  </h3>
                  <p className="font-body text-[13px] text-secondary leading-relaxed font-light transition-colors duration-500 group-hover:text-primary">
                    Small batch production, ensuring minimal waste and ethical labor.
                  </p>
                </div>
                <div className="mt-6 w-8 group-hover:w-full h-[2px] bg-[#264e3d]/20 group-hover:bg-[#264e3d] transition-all duration-700 rounded-full" />
              </div>

              {/* Prop 4 */}
              <div className="bg-background p-12 group hover:bg-gradient-to-br hover:from-white hover:to-surface-container-low transition-all duration-700 flex flex-col justify-between min-h-[300px] cursor-pointer">
                <div>
                  <span className="material-symbols-outlined text-[#264e3d] mb-8 text-3xl font-light block transition-all duration-700 ease-out group-hover:rotate-[360deg] group-hover:scale-125 group-hover:text-primary">
                    public
                  </span>
                  <h3 className="font-display text-xl text-primary mb-4 font-normal transition-all duration-500 group-hover:translate-x-1">
                    Global Reach
                  </h3>
                  <p className="font-body text-[13px] text-secondary leading-relaxed font-light transition-colors duration-500 group-hover:text-primary">
                    Expedited shipping to over 40 countries from our studio in Mumbai.
                  </p>
                </div>
                <div className="mt-6 w-8 group-hover:w-full h-[2px] bg-[#264e3d]/20 group-hover:bg-[#264e3d] transition-all duration-700 rounded-full" />
              </div>
            </div>
          </div>
        </section>

        {/* Sophisticated Shop by Fit */}
        <section className="py-32 md:py-48 bg-background overflow-hidden">
          <div className="max-w-container-max mx-auto px-6 md:px-margin-desktop">
            <div className="flex flex-col md:flex-row justify-between items-end mb-24 reveal">
              <div className="max-w-xl">
                <span className="font-label text-[10px] uppercase tracking-[0.4em] text-[#264e3d] mb-4 block font-semibold">
                  Curation
                </span>
                <h2 className="font-display text-4xl md:text-6xl tracking-tight leading-[1.1] font-normal">
                  The Taxonomy <br />
                  of Fit
                </h2>
              </div>
              <a
                href="https://wa.me/919624834116?text=Hello%20OldHobby!%20I%27d%20like%20to%20get%20size%20recommendations%20and%20view%20your%20fit%20guide."
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:block font-label text-[11px] uppercase tracking-[0.3em] border-b border-primary/20 pb-2 hover:border-[#264e3d] transition-colors"
              >
                View Size Guide
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
              {fitCategories.map((cat: any, idx: number) => {
                const bgImg = cat.img;

                return (
                  <Link
                    key={cat.slug || idx}
                    href={`/products?category=${cat.slug}`}
                    className="group cursor-pointer block reveal"
                    style={{ transitionDelay: `${idx * 0.1}s` }}
                  >
                    <div className="aspect-[3/4] overflow-hidden bg-surface mb-8 relative">
                      <div
                        className="w-full h-full bg-cover bg-center transition-transform duration-[2s] ease-out group-hover:scale-105"
                        style={{ backgroundImage: `url('${bgImg}')` }}
                      />
                      <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    </div>
                    <div className="flex items-center justify-between border-b border-primary/10 pb-4">
                      <h3 className="font-display text-2xl tracking-wide">
                        0{idx + 1} {cat.name}
                      </h3>
                      <span className="material-symbols-outlined text-secondary opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 transition-all duration-300">
                        arrow_forward
                      </span>
                    </div>
                    <p className="font-body text-[13px] text-secondary mt-2 font-light">{cat.desc}</p>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* High-End New Arrivals */}
        <section className="py-32 md:py-48 bg-surface-container/30 bg-surface/30 border-t border-primary/5">
          <div className="max-w-container-max mx-auto px-6 md:px-margin-desktop">
            <div className="text-center mb-32 reveal">
              <span className="font-label text-[10px] uppercase tracking-[0.5em] text-secondary mb-6 block font-medium">
                New Arrivals
              </span>
              <h2 className="font-display text-4xl md:text-6xl italic font-light">The Narrative Collection</h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-24">
              {displayProducts.map((p: any, idx: number) => {
                const imgUrl =
                  p.images?.[0]?.url ||
                  'https://lh3.googleusercontent.com/aida-public/AB6AXuAcCwEY6QtBVx3BXys2cdgq2RlMXUFR1KVBGQTDnR13tHtt4PtUgFnA23bdaptNMWtxPHN7dRyH_1lIZqwrLf_YdZoQaCB4A9I1dM54ZAwDVpzIlLH6Bz0YOGf0FSdqJa0MWp0eUCPw47MPPOfEzm6KHVy2yBiz8fiu8n-P86bC8429vDRuzoYXzrYk7UsqQMVXcDYQvjCk6-MtxJ67ahReMTGDNJ-FXb5dzh0y7CVENPlemgf18lLz_XPuX7qyYmfDd_pjwP8EexE';
                const price = p.discountPrice ? Number(p.discountPrice) : Number(p.basePrice);

                return (
                  <div key={p.id} className="group relative reveal" style={{ transitionDelay: `${idx * 0.1}s` }}>
                    <div className="aspect-[4/5] relative overflow-hidden bg-[#F8F7F5] mb-8 border border-black/5">
                      <Link href={`/products/${p.slug}`} className="block w-full h-full">
                        <div
                          className="w-full h-full bg-cover bg-center transition-transform duration-1000 group-hover:scale-105"
                          style={{ backgroundImage: `url('${imgUrl}')` }}
                        />
                      </Link>
                      <div className="absolute bottom-0 inset-x-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 z-20">
                        <LandingQuickAdd
                          product={{
                            id: p.id,
                            slug: p.slug,
                            title: p.title,
                            basePrice: Number(p.basePrice),
                            discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
                            images: p.images ? p.images.map((img: any) => ({ url: img.url })) : [],
                            stockQuantity: p.stockQuantity,
                          }}
                        />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <Link href={`/products/${p.slug}`}>
                          <h4 className="font-label text-[12px] uppercase tracking-widest text-primary font-medium hover:text-[#264e3d] transition-colors">
                            {p.title}
                          </h4>
                        </Link>
                        <span className="font-body text-[13px] text-secondary font-medium">
                          ₹{price.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex gap-2.5">
                        {p.colors && p.colors.length > 0 ? (
                          p.colors.map((clr: string, i: number) => (
                            <div
                              key={i}
                              className="w-3 h-3 rounded-full border border-primary/10"
                              style={{ backgroundColor: clr }}
                            />
                          ))
                        ) : (
                          <>
                            <div className="w-3 h-3 rounded-full bg-[#EAE7E1] border border-primary/10" />
                            <div className="w-3 h-3 rounded-full bg-[#1B1B1B]" />
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-32 text-center reveal">
              <Link
                href="/products"
                className="group flex items-center gap-6 mx-auto font-label text-[11px] uppercase tracking-[0.4em] text-primary hover:text-[#264e3d] transition-colors w-fit"
              >
                Explore all drops{' '}
                <span className="material-symbols-outlined transition-transform group-hover:translate-x-3">
                  arrow_right_alt
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* Personal Concierge Experience */}
        <section className="py-32 md:py-48 bg-background relative overflow-hidden">
          <div className="max-w-container-max mx-auto px-6 md:px-margin-desktop grid grid-cols-1 md:grid-cols-2 items-center gap-24">
            <div className="reveal">
              <span className="font-label text-[10px] uppercase tracking-[0.5em] text-[#264e3d] mb-8 block font-semibold">
                Service
              </span>
              <h2 className="font-display text-4xl md:text-6xl mb-10 leading-[1.1] tracking-tight">
                Personal <br />
                <span className="italic font-light">Concierge.</span>
              </h2>
              <p className="font-body text-base text-secondary mb-12 max-w-md font-light leading-relaxed">
                Not sure about your fit? Our material experts are available for live consultation to ensure your OLDHOBBY experience is tailored to your unique requirements.
              </p>
              <a
                className="inline-flex items-center gap-6 bg-[#264e3d] text-white px-10 py-6 rounded-full group transition-all hover:bg-primary shadow-xl shadow-[#264e3d]/20"
                href="https://wa.me/919624834116?text=Hello%20OldHobby!%20I%27d%20like%20to%20consult%20an%20expert%20about%20fitting%20and%20sizes."
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="font-label text-[11px] uppercase tracking-[0.3em] font-semibold">
                  Consult Expert via WhatsApp
                </span>
                <span className="material-symbols-outlined text-lg">chat</span>
              </a>
            </div>
            <div className="reveal relative h-[500px] hidden md:block" style={{ transitionDelay: '0.2s' }}>
              <div className="absolute inset-0 bg-surface rounded-3xl -rotate-2 scale-95 opacity-50" />
              <div className="absolute inset-0 bg-surface rounded-3xl rotate-1 scale-98 opacity-80" />
              <div className="absolute inset-0 bg-white rounded-3xl shadow-2xl flex flex-col items-center justify-center p-12 text-center border border-primary/5">
                <div className="w-24 h-24 rounded-full bg-surface mb-8 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[#264e3d] text-4xl font-light">support_agent</span>
                </div>
                <h3 className="font-display text-2xl mb-4 font-normal text-primary">Material Intentionality</h3>
                <p className="font-body text-sm text-secondary font-light max-w-[280px]">
                  Our concierge can provide HD imagery of fabric drapes, macro textures, and live size comparisons.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Newsletter */}
        <section className="py-32 md:py-48 bg-primary text-white noise-bg">
          <div className="max-w-3xl mx-auto px-6 text-center reveal">
            <h2 className="font-display text-4xl md:text-7xl mb-12 leading-[1.1] font-light">
              Join the <span className="italic font-extralight">Narrative.</span>
            </h2>
            <p className="font-body text-base text-white/60 mb-16 max-w-lg mx-auto font-light leading-relaxed">
              Subscribers receive early access to limited textile experiments and our seasonal philosophy journal.
            </p>
            <NewsletterForm />
            <p className="font-label text-[9px] uppercase tracking-[0.3em] mt-10 text-white/30">
              Privileged access is subject to our Privacy Framework.
            </p>
          </div>
        </section>
      </div>
    </LandingAnimations>
  );
}
