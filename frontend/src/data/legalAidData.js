/**
 * Legal Aid Assistance data
 * Sources: NALSA (nalsa.gov.in) and Tamil Nadu State Legal Services Authority
 * (tamilnadu.nalsa.gov.in / tnlegalservices.tn.gov.in)
 * Only verified official contact details are included.
 */

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim',
  'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal',
  'Andaman & Nicobar Islands', 'Chandigarh', 'Dadra & Nagar Haveli and Daman & Diu',
  'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
];

export const TAMIL_NADU_DISTRICTS = [
  'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore',
  'Dharmapuri', 'Dindigul', 'Erode', 'Kallakurichi', 'Kancheepuram',
  'Kannyakumari', 'Karur', 'Krishnagiri', 'Madurai', 'Mayiladuthurai',
  'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur', 'Pudukkottai',
  'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi',
  'Thanjavur', 'Theni', 'Tiruchirappalli', 'Tirunelveli', 'Tirupathur',
  'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur', 'Vellore',
  'Viluppuram', 'Virudhunagar'
];

export const NATIONAL_LEGAL_AID = {
  name: 'National Legal Services Authority (NALSA)',
  description: 'The central authority under the Legal Services Authorities Act, 1987 that provides free legal services to weaker sections of society across India.',
  address: 'Jaisalmer House, Man Singh Road, New Delhi - 110011',
  helpline: '15100 (Toll-Free)',
  website: 'https://nalsa.gov.in',
  applyOnline: 'https://nalsa.gov.in (Online Application) / https://scourtapp.nic.in/lsams (LSAMS portal)',
  email: 'nalsa-dla@nic.in'
};

export const TNSLSA = {
  name: 'Tamil Nadu State Legal Services Authority (TNSLSA)',
  description: 'State-level body that coordinates free legal aid, empanels lawyers, and conducts Lok Adalats across Tamil Nadu.',
  address: 'Gate No. 6, North Fort Road, High Court Campus, Chennai - 600 104',
  phones: ['044 - 25342834', '044 - 25343353', '044 - 25343144'],
  helpline: '044 - 25342441 (10 AM - 6 PM, working days)',
  tollFree: '1800 4252 441 (10 AM - 6 PM, working days)',
  email: 'tnslsa@gmail.com',
  website: 'https://tamilnadu.nalsa.gov.in',
  altWebsite: 'https://www.tnlegalservices.tn.gov.in'
};

export const getAuthoritiesForLocation = (state, district) => {
  const authorities = [];

  // State-level authority
  if (state === 'Tamil Nadu') {
    authorities.push({
      type: 'state',
      ...TNSLSA
    });
  } else {
    authorities.push({
      type: 'state',
      name: `${state} State Legal Services Authority`,
      description: `The State Legal Services Authority of ${state} provides free legal services to eligible citizens. Contact the authority directly or visit the NALSA directory at nalsa.gov.in/directory for official contact details.`,
      website: 'https://nalsa.gov.in/directory',
      helpline: 'NALSA Toll-Free: 15100'
    });
  }

  // District-level bodies (every district in India has a DLSA; every taluk has a TLSC)
  if (district) {
    authorities.push({
      type: 'district',
      name: `District Legal Services Authority (DLSA) - ${district}`,
      description: `Located in the premises of the ${district} District Court. The DLSA provides free legal representation, legal advice, and conducts Lok Adalats for eligible persons.`,
      address: `District Court premises, ${district} District Headquarters`,
      contactNote: state === 'Tamil Nadu'
        ? 'Contact TNSLSA (044 - 25342834) for the DLSA office address and panel lawyer details.'
        : 'Contact your State Legal Services Authority or the District Court registry for exact office address and contact numbers.'
    });

    authorities.push({
      type: 'taluk',
      name: `Taluk Legal Services Committee (TLSC) - ${district}`,
      description: `Located in the premises of the court in each taluk. The TLSC is usually the first point of contact for free legal aid at the grassroots level and handles cases within its taluk jurisdiction.`,
      contactNote: 'Visit the TLSC office inside your taluk court premises, or call the State Legal Services Authority helpline for guidance.'
    });
  }

  return authorities;
};

export const ELIGIBILITY_CRITERIA = [
  'Members of Scheduled Castes (SC) and Scheduled Tribes (ST)',
  'Women and children, especially victims of trafficking, violence, or cruelty',
  'Victims of disasters, industrial/occupational disasters, or mass disasters',
  'Industrial workmen and persons with disabled / mentally ill / leprosy-affected persons',
  'Citizens whose annual income is below the limit prescribed by the State Government',
  'Persons in custody or institutional care (including protective homes, juvenile homes)',
  'Victims of domestic violence, child abuse, or other crimes against women'
];

export const APPLICATION_STEPS = [
  'Identify the right authority: approach the Taluk Legal Services Committee (TLSC) for local matters, the District Legal Services Authority (DLSA) for district-level cases, or the State Legal Services Authority (SLSA) for state-level matters.',
  'Collect the free application form from the authority\'s front office, or write a simple application on paper with your name, address, income details, case details, and reason for seeking legal aid.',
  'Submit the application in person, by post, or online through the NALSA portal (nalsa.gov.in) or your State Legal Services Authority website. There is NO fee for the application.',
  'After submission you will receive a Diary Number — keep it safe to track your application status.',
  'If approved, a panel lawyer will be assigned to represent you free of cost. You can also call the NALSA helpline 15100 for urgent assistance.'
];
