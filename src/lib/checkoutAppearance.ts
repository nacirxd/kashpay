export const checkoutNames = {
  mz: {
    female: "Ana, Maria, Fátima, Amina, Amélia, Alice, Albertina, Adelaide, Adélia, Anabela, Angelina, Augusta, Beatriz, Berta, Carla, Carolina, Catarina, Celina, Clara, Conceição, Cristina, Dalila, Daniela, Deolinda, Dina, Dulce, Elisa, Elvira, Emília, Esperança, Ester, Eugénia, Felicidade, Fernanda, Filomena, Florinda, Francisca, Gabriela, Graça, Helena, Isabel, Ivone, Jacinta, Joana, Júlia, Laura, Lídia, Lina, Lúcia, Luísa, Madalena, Margarida, Mariana, Marta, Matilde, Mónica, Nadia, Natália, Neusa, Noémia, Paula, Raquel, Rosa, Rosália, Rosina, Sandra, Sara, Sónia, Teresa, Vitória, Zainab, Zaida, Salima, Jamila, Safira".split(", "),
    male: "Abdul, Abílio, Adamo, Adelino, Adriano, Afonso, Agostinho, Alberto, Alexandre, Alfredo, Álvaro, Amílcar, Amisse, António, Armando, Artur, Augusto, Basílio, Bento, Bernardo, Carlos, Celso, Cláudio, Daniel, David, Dércio, Domingos, Eduardo, Elias, Ernesto, Estêvão, Eusebio, Fábio, Faizal, Faustino, Feliciano, Fernando, Filipe, Francisco, Gabriel, Geraldo, Gil, Hélder, Henrique, Horácio, Inácio, Ismael, Ivan, Jaime, João, Joaquim, Jorge, José, Júlio, Leonardo, Lourenço, Luís, Manuel, Marcelino, Mário, Mateus, Miguel, Milton, Nacir, Nelson, Norberto, Orlando, Óscar, Paulo, Pedro, Rafael, Ricardo, Roberto, Rogério, Sérgio, Tomás, Valdemar, Victor, Zacarias".split(", "),
  },
  za: {
    female: "Nomsa, Thandi, Thandiwe, Zanele, Nandi, Naledi, Lerato, Lindiwe, Lungile, Nokuthula, Nonhlanhla, Nomvula, Nosipho, Siphokazi, Busisiwe, Bongi, Bongekile, Buhle, Ayanda, Asanda, Amahle, Andiswa, Anele, Dineo, Dimpho, Fikile, Hlengiwe, Khanyisile, Khensani, Lebogang, Lesedi, Mpho, Mbali, Mpumelelo, Nkosazana, Ntombi, Palesa, Puleng, Refilwe, Rethabile, Sibongile, Simphiwe, Sindiswa, Sinethemba, Siphesihle, Sizakele, Thembi, Thembeka, Tshegofatso, Tsholofelo, Vuyelwa, Zandile, Zinhle, Zodwa, Zoleka, Mandisa, Minenhle, Pretty, Precious, Boitumelo".split(", "),
    male: "Sipho, Thabo, Themba, Sibusiso, Bongani, Mandla, Jabulani, Dumisani, Mlungisi, Sandile, Sizwe, Siyabonga, Nkosi, Nkosinathi, Nhlanhla, Thulani, Vusi, Vuyani, Xolani, Zolani, Bhekizizwe, Bheki, Musa, Muzi, Mzwandile, Sifiso, Sfiso, Simphiwe, Lindani, Luyanda, Lwazi, Khaya, Khulekani, Mthokozisi, Mpho, Kabelo, Kagiso, Karabo, Katlego, Kgotso, Lebohang, Lehlohonolo, Lesego, Lucky, Masego, Neo, Ofentse, Oupa, Phenyo, Pule, Sello, Tebogo, Tshepo, Tumelo, Tshepho, Andile, Ayanda, Anele, Wandile, Senzo, Menzi, Nathi, Vuyo, Zwelakhe".split(", "),
  },
};
export const checkoutProvinces = {
  mz: ["Cabo Delgado", "Gaza", "Inhambane", "Manica", "Maputo", "Nampula", "Niassa", "Sofala", "Tete", "Zambézia"],
  za: ["Eastern Cape", "Free State", "Gauteng", "KwaZulu-Natal", "Limpopo", "Mpumalanga", "North West", "Northern Cape", "Western Cape"],
};
export function provinceFor(country: "mz" | "za", index: number): string {
  const provinces = checkoutProvinces[country];
  return provinces[((Math.floor(index) % provinces.length) + provinces.length) % provinces.length];
}
export type CheckoutAppearance = {
  theme: "original" | "emerald" | "ruby" | "ocean";
  banner: string;
  bannerAlt: string;
  popupEnabled: boolean;
  message: string;
  country: "mz" | "za";
  gender: "all" | "female" | "male";
  delay: number;
  interval: number;
  duration: number;
  limit: number;
  position: "left" | "right";
};
export const defaultAppearance: CheckoutAppearance = {
  theme: "original", banner: "", bannerAlt: "", popupEnabled: false,
  message: "{nome} acessou {produto}", country: "mz", gender: "all",
  delay: 8, interval: 20, duration: 5, limit: 5, position: "left",
};
const bounded = (value: unknown, fallback: number, min: number, max: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback;
export function normalizeAppearance(raw: unknown): CheckoutAppearance {
  const r = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
  return {
    theme: ["emerald", "ruby", "ocean"].includes(String(r.theme)) ? r.theme as CheckoutAppearance["theme"] : "original",
    banner: typeof r.banner === "string" && /^[a-f0-9-]{36}\/checkout-[\w.-]+$/.test(r.banner) ? r.banner : "",
    bannerAlt: typeof r.bannerAlt === "string" ? r.bannerAlt.slice(0, 160) : "",
    popupEnabled: r.popupEnabled === true,
    message: typeof r.message === "string" && r.message.trim() ? r.message.slice(0, 160) : defaultAppearance.message,
    country: r.country === "za" ? "za" : "mz",
    gender: r.gender === "female" || r.gender === "male" ? r.gender : "all",
    delay: bounded(r.delay, 8, 1, 300), interval: bounded(r.interval, 20, 1, 300),
    duration: bounded(r.duration, 5, 1, 30), limit: bounded(r.limit, 5, 1, 20),
    position: r.position === "right" ? "right" : "left",
  };
}
export function namesFor(settings: CheckoutAppearance): string[] {
  const pool = checkoutNames[settings.country];
  return settings.gender === "all" ? [...pool.female, ...pool.male] : pool[settings.gender];
}
export function activityMessage(template: string, name: string, product: string) {
  return template.split("{nome}").join(name).split("{produto}").join(product);
}