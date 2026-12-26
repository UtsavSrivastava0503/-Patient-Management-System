// Sample data, used only when the address has ?preview. Nothing is sent to the API.
if (new URLSearchParams(location.search).has('preview')) {
  const make = (id, name, city, age, gender, height, weight) => ({ id, name, city, age, gender, height, weight });
  const calc = p => {
    const bmi = +(p.weight / p.height ** 2).toFixed(2);
    return { ...p, bmi, verdict: bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese' };
  };
  let rows = [
    make('P001', 'Ananya Verma', 'Guwahati', 28, 'female', 1.65, 90),
    make('P002', 'Ravi Mehta', 'Mumbai', 35, 'male', 1.75, 85),
    make('P003', 'Sneha Kulkarni', 'Pune', 22, 'female', 1.6, 45),
    make('P004', 'Imran Sheikh', 'Lucknow', 47, 'male', 1.7, 68),
    make('P005', 'Neha Sinha', 'Kolkata', 30, 'female', 1.55, 75),
    make('P006', 'Harpreet Kaur', 'Amritsar', 61, 'female', 1.58, 64),
    make('P007', 'Arjun Nair', 'Kochi', 19, 'male', 1.8, 59),
    make('P008', 'Farida Ansari', 'Delhi', 54, 'female', 1.62, 71),
    make('P009', 'Vikram Reddy', 'Hyderabad', 42, 'male', 1.72, 92),
    make('P010', 'Meera Iyer', 'Chennai', 37, 'female', 1.6, 56),
    make('P011', 'Sanjay Das', 'Patna', 66, 'male', 1.68, 60)
  ];
  Object.assign(Api, {
    list: async () => rows.map(calc),
    get: async id => {
      const p = rows.find(r => r.id === id);
      if (!p) throw new Error('Patient not found');
      return calc(p);
    },
    create: async p => {
      if (rows.some(r => r.id === p.id)) throw new Error('Patient already exists');
      rows.push(p);
    },
    update: async (id, c) => Object.assign(rows.find(r => r.id === id), c),
    remove: async id => { rows = rows.filter(r => r.id !== id); }
  });
  document.getElementById('mode').textContent = 'Preview: sample data';
}
