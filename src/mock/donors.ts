export type Donor = {
  id: string;
  fullName: string;
  fatherName: string;
  cnic: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  occupation: string;
  notes?: string;
  status: "Active" | "Inactive";
  registrationDate: string;
};

const cities = ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta"];
const occupations = ["Businessman", "Doctor", "Engineer", "Teacher", "Shopkeeper", "Banker", "Farmer", "Lawyer"];
const firsts = ["Ahmed", "Muhammad", "Ali", "Hassan", "Hussain", "Bilal", "Raza", "Ali", "Imran", "Faisal", "Asad", "Kashif", "Saad", "Nasir", "Rashid", "Junaid", "Adnan", "Waseem", "Shahid", "Farhan", "Yasir", "Zubair", "Hamza", "Talha", "Salman", "Arsalan", "Babar", "Raheel", "Sajid", "Shoaib"];
const lasts = ["Khan", "Ahmed", "Malik", "Sheikh", "Qureshi", "Haider", "Hashmi", "Raza", "Hussain", "Iqbal", "Mahmood", "Aslam", "Akhtar", "Latif", "Sattar", "Yousuf"];

function pad(n: number, w = 4) { return String(n).padStart(w, "0"); }
function rand<T>(arr: readonly T[], i: number): T { return arr[i % arr.length]; }

export const donors: Donor[] = Array.from({ length: 30 }, (_, i) => {
  const fn = rand(firsts, i * 7 + 3);
  const ln = rand(lasts, i * 3 + 1);
  const father = rand(firsts, i * 11 + 5);
  return {
    id: `D-${pad(i + 1)}`,
    fullName: `${fn} ${ln}`,
    fatherName: `${father} ${ln}`,
    cnic: `${42101}-${pad(1000000 + i * 13731, 7)}-${(i % 9) + 1}`,
    phone: `+92 3${(i % 5) + 0}${(i * 7) % 10} ${pad(1000000 + i * 313, 7)}`,
    whatsapp: `+92 3${(i % 5) + 0}${(i * 7) % 10} ${pad(1000000 + i * 313, 7)}`,
    email: `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@example.com`,
    address: `House ${i + 5}, Street ${(i % 12) + 1}, Block ${String.fromCharCode(65 + (i % 8))}`,
    city: rand(cities, i),
    occupation: rand(occupations, i + 2),
    notes: i % 4 === 0 ? "Long-time supporter" : "",
    status: i % 13 === 0 ? "Inactive" : "Active",
    registrationDate: new Date(2023, (i * 3) % 12, ((i * 5) % 27) + 1).toISOString().slice(0, 10),
  };
});