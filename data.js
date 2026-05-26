// Mock Database for KeebCraft E-Commerce Store

const KEEBCRAFT_DATA = {
  products: [
    {
      id: "prod-cyberretro-75",
      name: "KeebCraft CyberRetro 75",
      shortDescription: "A retro-futuristic 75% mechanical keyboard with dynamic neon side glows.",
      description: "Step into the neon grid with the CyberRetro 75. Featuring a sleek 75% layout that maximizes desk space without sacrificing function, this board blends 80s synthwave aesthetics with state-of-the-art keyboard engineering. Complete with customizable side RGB light strips, premium hot-swappable sockets, and pre-lubed stabilizers, it's designed to deliver a buttery-smooth typing experience right out of the box.",
      price: 189,
      category: "Keyboards",
      stock: 12,
      soldCount: 142,
      rating: 4.8,
      reviewsCount: 38,
      images: [
        "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=800",
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=800",
        "https://images.unsplash.com/photo-1595225476474-87563907a212?q=80&w=800"
      ],
      specs: {
        "Layout": "75% ANSI layout (82 Keys)",
        "Mounting Style": "Gasket Mounted",
        "Case Material": "Premium CNC Anodized Aluminum",
        "Hot-swappable": "Yes, 3-pin & 5-pin support",
        "Backlight": "South-facing 16.8M RGB",
        "Connectivity": "USB-C, 2.4GHz Wireless, Bluetooth 5.1",
        "Plate": "Polycarbonate (PC) plate"
      },
      options: {
        name: "Switch Type",
        values: ["Linear (Cream Pink)", "Tactile (Ocean Brown)", "Clicky (Glow Blue)"]
      },
      tags: ["Hot-swap", "Gasket", "RGB", "Wireless"],
      featured: true,
      bestSeller: true,
      latest: false,
      discount: 10 // 10% off promotion
    },
    {
      id: "prod-glowwave-ghost",
      name: "GlowWave Ghost 60",
      shortDescription: "Frosted acrylic 60% keyboard with fully addressable multi-layer underglow.",
      description: "The GlowWave Ghost 60 is a minimalist masterpiece. Constructed with a seamless frosted acrylic case, it diffuses internal RGB underglow into a beautiful ambient aura around your desk. Built on a ultra-compact 60% form factor, this keyboard is perfect for clean minimalist desks or gaming setups requiring wide mouse movements. Preloaded with silky linear Yellow switches.",
      price: 149,
      category: "Keyboards",
      stock: 3, // Low stock warning trigger
      soldCount: 98,
      rating: 4.6,
      reviewsCount: 22,
      images: [
        "https://images.unsplash.com/photo-1601445638532-3c6f6c3aa1d6?q=80&w=800",
        "https://images.unsplash.com/photo-1541140111813-8222e9d90981?q=80&w=800"
      ],
      specs: {
        "Layout": "60% Layout (61 Keys)",
        "Case Material": "Frosted CNC Acrylic",
        "Hot-swappable": "Yes, 5-pin support",
        "Switches": "Pre-lubed Gateron Yellow (Linear)",
        "Backlight": "Full Case RGB Underglow & Per-Key RGB",
        "Connectivity": "Detachable USB-C",
        "Stabilizers": "Plate-mounted, factory lubed"
      },
      options: {
        name: "Switch Type",
        values: ["Pre-lubed Gateron Yellow (Linear)"]
      },
      tags: ["Acrylic", "RGB", "60% Layout"],
      featured: false,
      bestSeller: false,
      latest: true,
      discount: 0
    },
    {
      id: "prod-vortix-98",
      name: "Vortix Aluminum 98",
      shortDescription: "Massive premium full-aluminum 98-key board with a customizable rotary knob.",
      description: "Designed for professionals and keyboard enthusiasts who demand both aesthetics and functionality. The Vortix Aluminum 98 features a massive CNC-milled aluminum chassis with an integrated brass weight for deep acoustic resonance. With a layout that preserves the numpad in a compact configuration and a tactical rotary dial for volume and media control, it is the ultimate desktop centerpiece.",
      price: 249,
      category: "Keyboards",
      stock: 8,
      soldCount: 56,
      rating: 4.9,
      reviewsCount: 15,
      images: [
        "https://images.unsplash.com/photo-1626908013351-800ddd734b8a?q=80&w=800",
        "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=800"
      ],
      specs: {
        "Layout": "98-key Layout with Numpad",
        "Case Material": "Solid CNC Aluminum (Black Anodized)",
        "Weight": "Integrated Brass Sandblasted Weight (2.1 kg assembled)",
        "Rotary Knob": "Fully programmable aluminum encoder",
        "Hot-swappable": "Yes",
        "Backlight": "South-facing white LED ambient",
        "Connectivity": "USB-C wired, 1000Hz Polling Rate"
      },
      options: {
        name: "Switch Type",
        values: ["Silent Linear (Mute Black)", "Tactile (Panda Brown)"]
      },
      tags: ["Aluminum", "Numpad", "Media Knob", "Premium"],
      featured: true,
      bestSeller: false,
      latest: true,
      discount: 15 // 15% discount promo
    },
    {
      id: "prod-aki-shiba-keycaps",
      name: "Aki-Shiba Dye-Sub Keycaps",
      shortDescription: "Charming Shiba Inu themed PBT dye-sublimated cherry profile keycap set.",
      description: "Bring a touch of cute loyalty to your workstation. The Aki-Shiba keycap set is made of premium, ultra-durable PBT plastic with dye-sublimated legends that will never fade or shine. Featuring sweet Shiba Inu novelty keycaps and a warm cream, pastel green, and terracotta color scheme, it adds an instant cozy aesthetic to any layout.",
      price: 59,
      category: "Keycaps",
      stock: 15,
      soldCount: 210,
      rating: 4.7,
      reviewsCount: 45,
      images: [
        "https://images.unsplash.com/photo-1595225476474-87563907a212?q=80&w=800",
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=800"
      ],
      specs: {
        "Material": "Thick PBT (1.4mm)",
        "Profile": "Cherry Profile",
        "Printing Process": "Dye-Sublimation (5 sides)",
        "Keys Count": "134 Keys (covers ANSI standard, ISO, 75%, 65%, 60%)",
        "Compatibility": "Cherry MX and MX-clone stems"
      },
      options: {
        name: "Layout Profile",
        values: ["Cherry Profile (Standard)"]
      },
      tags: ["PBT", "Dye-sub", "Cherry Profile", "Shiba Inu"],
      featured: false,
      bestSeller: true,
      latest: false,
      discount: 0
    },
    {
      id: "prod-cybersynth-keycaps",
      name: "CyberSynth GMK Double-Shot Keycaps",
      shortDescription: "Ultra-vibrant cyberpunk themed double-shot ABS premium keycaps.",
      description: "Engineered for maximum contrast and high-voltage desk aesthetics. The CyberSynth GMK set uses thick double-shot ABS to achieve crisp, high-definition legends in electric cyan and hot magenta over deep obsidian black. The legends will never wear off, ensuring your board remains ready for the neon future.",
      price: 119,
      category: "Keycaps",
      stock: 4,
      soldCount: 85,
      rating: 4.8,
      reviewsCount: 29,
      images: [
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=800",
        "https://images.unsplash.com/photo-1595225476474-87563907a212?q=80&w=800"
      ],
      specs: {
        "Material": "Premium Double-shot ABS",
        "Profile": "Cherry Profile",
        "Legends": "Highly legible cyan & magenta neon legends",
        "Keys Count": "148 Keys",
        "Compatibility": "Fits Cherry MX stems & layout clones"
      },
      options: {
        name: "Layout Profile",
        values: ["Cherry Profile (Double-Shot)"]
      },
      tags: ["ABS", "Double-shot", "Cyberpunk", "Neon"],
      featured: true,
      bestSeller: true,
      latest: false,
      discount: 0
    },
    {
      id: "prod-aviator-cable",
      name: "Gold-Plated Aviator Coiled Cable",
      shortDescription: "Dual-sleeve paracord coiled USB-C cable with quick-release GX16 aviator.",
      description: "Tie your desktop theme together with this premium coiled keyboard cable. Handcrafted using dual-sleeved paracord and high-density techflex, it offers a perfect rigid coil that won't sag over time. Equipped with a heavy-duty, gold-plated GX16 aviator connector for quick release, it represents the gold standard of keyboard cables.",
      price: 35,
      category: "Accessories",
      stock: 25,
      soldCount: 340,
      rating: 4.9,
      reviewsCount: 78,
      images: [
        "https://images.unsplash.com/photo-1625842268584-8f3290e48711?q=80&w=800",
        "https://images.unsplash.com/photo-1616440347437-b1c73416efc2?q=80&w=800"
      ],
      specs: {
        "Connection": "USB-A to USB-C",
        "Coil Length": "6 inches (15cm)",
        "Straight Cord Length": "4 feet (1.2m)",
        "Aviator Connector": "GX16 4-pin, gold-plated zinc alloy",
        "Sleeving": "Paracord 550 + Techflex double-weave"
      },
      options: {
        name: "Cable Color",
        values: ["Cyber Pink-Cyan", "Classic Carbon Black", "Laser Purple"]
      },
      tags: ["Cable", "Coiled", "Aviator", "USB-C"],
      featured: false,
      bestSeller: true,
      latest: true,
      discount: 0
    },
    {
      id: "prod-lube-station",
      name: "Switch Lubrication Deluxe Station",
      shortDescription: "Sturdy acrylic lube station equipped with switch openers and Krytox lube.",
      description: "Make the tedious process of switch modding clean and efficient. This premium lubrication station holds up to 36 switches, stems, and springs simultaneously. Crafted from thick, clear acrylic with custom-designed slots, it includes a metallic MX switch opener, high-quality fine lube brushes, and a jar of authentic Krytox GPL 205g0 lubricant.",
      price: 29,
      category: "Accessories",
      stock: 2, // Low stock alert
      soldCount: 120,
      rating: 4.5,
      reviewsCount: 18,
      images: [
        "https://images.unsplash.com/photo-1595225476474-87563907a212?q=80&w=800",
        "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=800"
      ],
      specs: {
        "Material": "High-transparency polished Acrylic",
        "Switch Slots": "36 positions",
        "Included Lubes": "1x Krytox GPL 205g0 (5g), 1x GPL 105 spring oil (3g)",
        "Tools Pack": "1x Stem Picker, 2x Lubrication Brushes, 1x Metal Switch Opener"
      },
      options: {
        name: "Bundle Kit",
        values: ["Standard Station Kit"]
      },
      tags: ["DIY", "Tools", "Lubrication"],
      featured: false,
      bestSeller: false,
      latest: true,
      discount: 0
    },
    {
      id: "prod-deskmat-mountain",
      name: "Mountain Line Aesthetic Desk Mat",
      shortDescription: "Generous 900x400mm micro-weave desk mat with stitched anti-fray edges.",
      description: "Elevate your desktop canvas. The Mountain Line desk mat features a sleek minimalist topographic pattern that looks gorgeous under any mechanical keyboard. Made with smooth, low-friction micro-weave cloth and supported by an anti-slip natural rubber base, this extra-large mat provides ample space for both your typing and precision mouse tracking.",
      price: 25,
      category: "Accessories",
      stock: 40,
      soldCount: 500,
      rating: 4.7,
      reviewsCount: 104,
      images: [
        "https://images.unsplash.com/photo-1616440347437-b1c73416efc2?q=80&w=800",
        "https://images.unsplash.com/photo-1625842268584-8f3290e48711?q=80&w=800"
      ],
      specs: {
        "Dimensions": "900 mm x 400 mm",
        "Thickness": "4 mm (High cushioning)",
        "Surface Material": "Low-friction micro-weave tracking cloth",
        "Base Material": "Anti-slip eco-friendly natural rubber",
        "Edge Finish": "Dense stitched anti-fray borders"
      },
      options: {
        name: "Pattern",
        values: ["Topographic Dark Gray", "Topographic Snow White", "Neon Grid Line"]
      },
      tags: ["Desk Mat", "Aesthetic", "Large Mat"],
      featured: false,
      bestSeller: true,
      latest: false,
      discount: 20 // 20% discount promotion
    }
  ],

  categories: ["All", "Keyboards", "Keycaps", "Accessories"],

  users: [
    {
      email: "member@keebcraft.com",
      password: "password123",
      name: "Thanh Công",
      avatar: "https://api.dicebear.com/7.x/pixel-art/svg?seed=ThanhCong",
      tier: "Gold Member",
      points: 750,
      discountRate: 0.10, // 10% Gold tier discount on checkout!
      history: [
        { orderId: "KB-8432", date: "2026-04-12", total: 189, status: "Delivered" },
        { orderId: "KB-9110", date: "2026-05-18", total: 35, status: "Delivered" }
      ]
    },
    {
      email: "platinum@keebcraft.com",
      password: "platinum123",
      name: "Kim Chi",
      avatar: "https://api.dicebear.com/7.x/pixel-art/svg?seed=KimChi",
      tier: "Platinum Member",
      points: 1850,
      discountRate: 0.15, // 15% Platinum discount!
      history: [
        { orderId: "KB-7721", date: "2026-03-01", total: 438, status: "Delivered" }
      ]
    },
    {
      email: "bronze@keebcraft.com",
      password: "password123",
      name: "Nguyên Vũ",
      avatar: "https://api.dicebear.com/7.x/pixel-art/svg?seed=NguyenVu",
      tier: "Bronze Member",
      points: 80,
      discountRate: 0.03, // 3% Bronze discount
      history: []
    }
  ],

  promotions: [
    {
      code: "WELCOME10",
      description: "10% off for new members' first order",
      discount: 0.10
    },
    {
      code: "KEEBFEST20",
      description: "20% off on all Keycaps and Accessories",
      discount: 0.20
    }
  ]
};

// Export data depending on environment
if (typeof module !== "undefined" && module.exports) {
  module.exports = KEEBCRAFT_DATA;
} else {
  window.KEEBCRAFT_DATA = KEEBCRAFT_DATA;
}
