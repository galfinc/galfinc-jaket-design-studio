import { createServer } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

const PORT = Number(process.env.PORT || 8787);
const MCP_PATH = "/mcp";
const WHATSAPP = "6289621657035";

const company = {
  name: "PT GALFINC INDONESIA",
  brand: "GALFINC",
  tagline: "Vendor | Produksi | Konveksi Premium",
  website: "https://galfinc.com",
  instagram: "https://instagram.com/galfinc",
  email: "galfinc.id@gmail.com",
  whatsapp: WHATSAPP,
  address: "Komplek Cilame Indah Blok A38, Ngamprah, Kabupaten Bandung Barat 40552, Indonesia",
  moq: "Minimum order 24 pcs untuk produksi custom.",
  products: [
    "Jaket custom (varsity, bomber, coach, dan model sesuai brief)",
    "Hoodie dan sweater",
    "Kaos dan long sleeve",
    "Wearpack dan workwear",
    "Rompi dan seragam custom",
    "Celana dan produk denim",
    "Custom handpainted"
  ],
  customers: [
    "Brand clothing",
    "Komunitas dan organisasi",
    "Perusahaan dan proyek",
    "Sekolah dan kampus",
    "Instansi dan pengadaan"
  ],
  sample: "Pembuatan sample dapat dibicarakan setelah spesifikasi dan rencana produksi dikonfirmasi. Kisaran biaya sample yang pernah digunakan adalah Rp350.000–Rp700.000 per model, dibayar di awal. Biaya sample dapat diperhitungkan sebagai kredit jika produksi minimal 100 pcs, sesuai kesepakatan penawaran."
};

const catalog = [
  { category: "jaket", items: ["Varsity", "Bomber", "Coach jacket", "Jaket jeans", "Jaket custom"] },
  { category: "hoodie", items: ["Hoodie fleece", "Hoodie cotton fleece", "Sweater custom"] },
  { category: "kaos", items: ["T-shirt", "Long sleeve", "Heavyweight T-shirt"] },
  { category: "workwear", items: ["Wearpack", "Work jacket", "Rompi safety", "Seragam kerja"] },
  { category: "lainnya", items: ["Celana custom", "Denim", "Custom handpainted"] }
];

function createMcpServer() {
  const server = new McpServer(
    { name: "galfinc-custom-apparel-assistant", version: "1.0.0" },
    {
      instructions:
        "Anda adalah asisten informasi resmi GALFINC. Jawab dalam Bahasa Indonesia yang ramah, ringkas, dan jujur. Gunakan tools untuk informasi perusahaan, katalog, dan menyiapkan permintaan penawaran. Jangan mengarang harga, stok, waktu produksi, sertifikasi, atau janji. Harga final harus dikonfirmasi admin GALFINC. MOQ standar yang diinformasikan adalah 24 pcs. Untuk permintaan penawaran, kumpulkan jenis produk, jumlah, ukuran, bahan/warna, desain, dan tenggat jika tersedia."
    }
  );

  server.registerTool(
    "get_galfinc_profile",
    {
      title: "Informasi PT GALFINC INDONESIA",
      description: "Ambil profil, alamat, kontak, layanan, dan minimum order GALFINC. Gunakan saat customer bertanya tentang perusahaan atau cara menghubungi GALFINC.",
      inputSchema: {},
      outputSchema: z.object({
        company: z.string(),
        tagline: z.string(),
        website: z.string(),
        instagram: z.string(),
        email: z.string(),
        whatsapp: z.string(),
        address: z.string(),
        minimum_order: z.string(),
        customer_segments: z.array(z.string())
      }),
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false }
    },
    async () => ({
      structuredContent: {
        company: company.name,
        tagline: company.tagline,
        website: company.website,
        instagram: company.instagram,
        email: company.email,
        whatsapp: "+62 896-2165-7035",
        address: company.address,
        minimum_order: company.moq,
        customer_segments: company.customers
      },
      content: [{ type: "text", text: "Informasi resmi GALFINC berhasil diambil." }]
    })
  );

  server.registerTool(
    "search_galfinc_products",
    {
      title: "Cari produk GALFINC",
      description: "Cari jenis produk atau layanan yang dapat dibantu GALFINC. Gunakan saat customer bertanya apakah GALFINC menerima produksi produk tertentu. Jangan memberikan harga kecuali tersedia secara eksplisit.",
      inputSchema: { keyword: z.string().min(1).max(100) },
      outputSchema: z.object({
        matches: z.array(z.object({ category: z.string(), products: z.array(z.string()) })),
        note: z.string()
      }),
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false }
    },
    async ({ keyword }) => {
      const q = keyword.toLowerCase();
      const matches = catalog
        .filter((group) => group.category.includes(q) || group.items.some((item) => item.toLowerCase().includes(q)) || q.includes(group.category))
        .map((group) => ({ category: group.category, products: group.items }));
      const result = matches.length ? matches : catalog.map((group) => ({ category: group.category, products: group.items }));
      return {
        structuredContent: {
          matches: result,
          note: matches.length ? "Produk terkait ditemukan. Ketersediaan model, bahan, dan harga perlu dikonfirmasi admin." : "Belum ada kecocokan persis. GALFINC dapat meninjau brief custom melalui admin."
        },
        content: [{ type: "text", text: matches.length ? "Produk terkait ditemukan." : "Tidak ditemukan kecocokan persis; tampilkan kategori umum dan arahkan customer untuk konsultasi." }]
      };
    }
  );

  server.registerTool(
    "get_galfinc_order_guide",
    {
      title: "Panduan pemesanan GALFINC",
      description: "Jelaskan alur konsultasi dan pemesanan produk custom GALFINC, termasuk MOQ dan informasi yang perlu disiapkan customer.",
      inputSchema: {},
      outputSchema: z.object({
        steps: z.array(z.string()),
        minimum_order: z.string(),
        sample_policy: z.string(),
        information_needed: z.array(z.string()),
        contact: z.string()
      }),
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false }
    },
    async () => ({
      structuredContent: {
        steps: [
          "Customer mengirim jenis produk, jumlah, desain/referensi, ukuran, bahan, dan warna.",
          "Admin meninjau kebutuhan dan menyiapkan penawaran harga.",
          "Spesifikasi, harga, dan jadwal disepakati sebelum produksi.",
          "Produksi dimulai setelah persetujuan penawaran dan pembayaran uang muka sesuai kesepakatan."
        ],
        minimum_order: company.moq,
        sample_policy: company.sample,
        information_needed: ["Jenis produk", "Jumlah pesanan", "Size chart atau rincian ukuran", "Bahan dan warna", "Desain/logo/referensi", "Target tanggal selesai", "Kota tujuan pengiriman"],
        contact: "WhatsApp +62 896-2165-7035"
      },
      content: [{ type: "text", text: "Panduan pemesanan GALFINC berhasil diambil." }]
    })
  );

  server.registerTool(
    "prepare_galfinc_quote",
    {
      title: "Siapkan permintaan penawaran GALFINC",
      description: "Susun ringkasan kebutuhan customer dan tautan WhatsApp untuk meminta penawaran dari admin GALFINC. Tool ini TIDAK mengirim pesan otomatis dan TIDAK menghitung harga final.",
      inputSchema: {
        product: z.string().min(2).max(100),
        quantity: z.number().int().positive().max(100000),
        sizes: z.string().max(300).optional(),
        material_color: z.string().max(500).optional(),
        design_details: z.string().max(1000).optional(),
        deadline: z.string().max(100).optional(),
        delivery_city: z.string().max(100).optional(),
        customer_name: z.string().max(100).optional()
      },
      outputSchema: z.object({
        summary: z.string(),
        whatsapp_url: z.string(),
        notice: z.string()
      }),
      annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false }
    },
    async (args) => {
      const lines = [
        "Halo admin GALFINC, saya ingin meminta penawaran produksi custom.",
        "",
        `Nama: ${args.customer_name || "-"}`,
        `Produk: ${args.product}`,
        `Jumlah: ${args.quantity} pcs`,
        `Ukuran: ${args.sizes || "Belum ditentukan"}`,
        `Bahan/warna: ${args.material_color || "Mohon rekomendasi"}`,
        `Detail desain: ${args.design_details || "Akan dikirim menyusul"}`,
        `Target selesai: ${args.deadline || "Fleksibel / diskusi"}`,
        `Kota pengiriman: ${args.delivery_city || "Belum ditentukan"}`,
        "",
        "Mohon informasi estimasi harga dan proses selanjutnya. Terima kasih."
      ];
      const summary = lines.join("\n");
      return {
        structuredContent: {
          summary,
          whatsapp_url: `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(summary)}`,
          notice: "Permintaan belum dikirim. Customer perlu membuka tautan WhatsApp dan menekan tombol kirim sendiri. Harga final hanya diberikan oleh admin GALFINC."
        },
        content: [{ type: "text", text: "Ringkasan penawaran sudah disiapkan. Customer harus membuka tautan WhatsApp dan mengirim pesannya sendiri." }]
      };
    }
  );

  return server;
}

const httpServer = createServer(async (req, res) => {
  if (!req.url) {
    res.writeHead(400).end("Missing URL");
    return;
  }
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (req.method === "GET" && url.pathname === "/") {
    res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({
      service: "GALFINC ChatGPT Assistant",
      status: "ok",
      mcp_endpoint: "/mcp"
    }));
    return;
  }

  if (req.method === "GET" && url.pathname === "/health") {
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method === "OPTIONS" && url.pathname === MCP_PATH) {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "content-type, mcp-session-id, mcp-protocol-version",
      "Access-Control-Expose-Headers": "Mcp-Session-Id"
    });
    res.end();
    return;
  }

  const methods = new Set(["POST", "GET", "DELETE"]);
  if (url.pathname === MCP_PATH && req.method && methods.has(req.method)) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id");
    const server = createMcpServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true
    });
    res.on("close", () => {
      transport.close();
      server.close();
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res);
    } catch (error) {
      console.error("GALFINC MCP request error:", error);
      if (!res.headersSent) res.writeHead(500).end("Internal server error");
    }
    return;
  }

  res.writeHead(404).end("Not Found");
});

httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`GALFINC MCP server listening on port ${PORT}`);
});
