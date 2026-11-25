// machine_categories ids, copied from supabase/migrations/009_seed_machine_categories.sql.
// Hardcoded (not looked up by name) for the same reason as 016_seed_mock_data.sql:
// names are only unique per parent and some carry trailing whitespace.

export const CAT = {
  // Top level
  AIR_COMPRESSOR: '9ea43a06-282e-5f0a-ade3-329b9fdd44b9',
  CONSTRUCTION: '0bc6905e-89cb-5187-af2d-e2fc6f9ea665',
  FOOD_PROCESSING: '0b42ee10-2315-5435-8d3b-c79b2bd1a3b6',
  GENERATORS: 'a5f18b8c-0b40-597b-95d0-3340fb84e27e',
  HEAT_TREATMENT: '55e949fb-af4b-54ce-b912-03cc87c01d08',
  MATERIAL_HANDLING: '47cee8b4-8318-50ab-b15e-865512d319c2',
  METAL_WORKING: '6fdaa1d1-1ba1-52ee-80dd-e063cbd61d3d',
  OTHER_MACHINES: '5dfa1dbe-3bd7-57eb-a9b4-a2769423f76e',
  PACKAGING: 'ed7bfc96-7098-508d-9cb1-f076d85b155d',
  PLASTIC_PROCESSING: '0c249594-745e-5b8d-b805-ce6a7b3e8e8d',
  SHEET_METAL: '0f3b5f3a-9d12-5036-8a87-2310383e1391',

  // Air Compressor
  INDUSTRIAL_COMPRESSOR: '61ad7059-ea1a-5dd9-8885-99f6dbf1b8e7',
  RECIPROCATING_COMPRESSOR: '133be9e4-0b91-5081-9b48-c8ef9d0a533a',
  // Food Processing
  FOOD_PACKAGING_MACHINE: 'b8b9f7f3-e539-515a-8c79-732bdd254c80',
  // Generators
  GEN_10_100_KVA: '57025501-a1fb-54ec-9248-b8d56e884372',
  // Heat Treatment & Finishing
  HEAT_TREATMENT_OTHERS: 'e75fd5aa-6521-5c00-a334-5cc2f249acdf',
  SHOT_BLASTING: '661e1854-9abd-5900-b016-39150c96878f',
  // Industrial Heat Exchanger
  INDUSTRIAL_CHILLER: 'b43d64f7-082f-522e-9a1f-cc66e5d41aa5',
  // Material Handling
  MATERIAL_HANDLING_MACHINERY: '049190a2-0264-5057-9eea-5c2cfa81e2bb',
  // Metal Working
  VMC: 'd40e62af-fa55-5c19-bd8b-df625c79a74e',
  POWER_PRESS: 'c9609302-cece-51da-b96d-d8b9dc9129ba',
  CNC_TURNING: '101d8499-11ba-5411-a0dd-dc35f21c67af',
  WELDING_CUTTING: '1d00215a-0391-5fc6-a245-ab314436629d',
  CNC_MILLING: 'fcd2fe94-3f13-5ad5-9fc7-4be2dcecbd2d',
  CYLINDRICAL_GRINDER: '3a3b34be-1722-5319-9b80-dfc8ce75ebd3',
  LATHE: '011ddcfb-078b-5d7c-9583-ac97ced0fe33',
  HOBBING: 'f4667cd2-d562-5797-b356-645baffc8b70',
  METAL_WORKING_OTHERS: 'd7872a15-17c8-5fa9-921f-0d6f45560b7b',
  SURFACE_GRINDER: '652efd7e-5929-505f-bc4f-a37e93340901',
  GRINDING_MACHINE: 'e78d011d-1205-5acf-a2ee-ea11c403dbae',
  RADIAL_DRILLING: 'c5640650-6edd-585d-8dbe-a466bcb8e494',
  HMC: 'ea8513d5-4f55-5413-bf0c-de374ba36caa',
  // Other Machines
  OTHER_MACHINES_ALL: 'cbae9d14-1840-5312-bf5c-ce44f16a83f1',
  // Packaging
  PACKAGING_INDUSTRIES: '5f5a1c7b-39b1-5fb4-a2fc-e0b68c6af557',
  // Plastic Processing
  INJECTION_BLOW_MOLDING: 'd93a5a1a-f2de-53a4-a716-1a01cb86b9e0',
  // Sheet Metal
  PRESS_BRAKE: '504cc336-463b-561f-96bb-374f36bd0a4f',
  LASER_CUTTING: '8b7eacc9-9296-5813-a4b4-dc4ae5724c24',
  SHEARING: '555a911c-a0da-56fd-b72e-85d268ae86e2'
}
