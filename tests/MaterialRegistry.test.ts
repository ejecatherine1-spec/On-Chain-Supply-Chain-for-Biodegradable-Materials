import { describe, it, expect, beforeEach } from "vitest";
import { stringUtf8CV, uintCV } from "@stacks/transactions";

const ERR_NOT_AUTHORIZED = 100;
const ERR_INVALID_COMPOSITION = 101;
const ERR_INVALID_DECOMP_RATE = 102;
const ERR_INVALID_STANDARD = 103;
const ERR_INVALID_NAME = 104;
const ERR_INVALID_DESCRIPTION = 105;
const ERR_MATERIAL_ALREADY_EXISTS = 106;
const ERR_MATERIAL_NOT_FOUND = 107;
const ERR_INVALID_MATERIAL_TYPE = 115;
const ERR_INVALID_ENV_CONDITION = 116;
const ERR_INVALID_CERT_LEVEL = 117;
const ERR_INVALID_LOCATION = 118;
const ERR_INVALID_UNIT = 119;
const ERR_INVALID_MIN_DECOMP_TIME = 110;
const ERR_INVALID_MAX_DECOMP_TIME = 111;
const ERR_MAX_MATERIALS_EXCEEDED = 114;
const ERR_INVALID_UPDATE_PARAM = 113;
const ERR_AUTHORITY_NOT_VERIFIED = 109;
const ERR_INVALID_SUPPLIER = 121;
const ERR_INVALID_COST = 122;
const ERR_INVALID_DENSITY = 123;
const ERR_INVALID_STRENGTH = 124;
const ERR_INVALID_FLEXIBILITY = 125;

interface Material {
  name: string;
  composition: string;
  decompRate: number;
  standard: string;
  description: string;
  timestamp: number;
  manufacturer: string;
  materialType: string;
  envCondition: string;
  certLevel: number;
  location: string;
  unit: string;
  status: boolean;
  minDecompTime: number;
  maxDecompTime: number;
  supplier: string;
  costPerUnit: number;
  density: number;
  strength: number;
  flexibility: number;
}

interface MaterialUpdate {
  updateName: string;
  updateDescription: string;
  updateDecompRate: number;
  updateTimestamp: number;
  updater: string;
}

interface Result<T> {
  ok: boolean;
  value: T;
}

class MaterialRegistryMock {
  state: {
    nextMaterialId: number;
    maxMaterials: number;
    registrationFee: number;
    authorityContract: string | null;
    materials: Map<number, Material>;
    materialUpdates: Map<number, MaterialUpdate>;
    materialsByName: Map<string, number>;
  } = {
    nextMaterialId: 0,
    maxMaterials: 5000,
    registrationFee: 500,
    authorityContract: null,
    materials: new Map(),
    materialUpdates: new Map(),
    materialsByName: new Map(),
  };
  blockHeight: number = 0;
  caller: string = "ST1TEST";
  authorities: Set<string> = new Set(["ST1TEST"]);
  stxTransfers: Array<{ amount: number; from: string; to: string | null }> = [];

  constructor() {
    this.reset();
  }

  reset() {
    this.state = {
      nextMaterialId: 0,
      maxMaterials: 5000,
      registrationFee: 500,
      authorityContract: null,
      materials: new Map(),
      materialUpdates: new Map(),
      materialsByName: new Map(),
    };
    this.blockHeight = 0;
    this.caller = "ST1TEST";
    this.authorities = new Set(["ST1TEST"]);
    this.stxTransfers = [];
  }

  isVerifiedAuthority(principal: string): Result<boolean> {
    return { ok: true, value: this.authorities.has(principal) };
  }

  setAuthorityContract(contractPrincipal: string): Result<boolean> {
    if (contractPrincipal === "SP000000000000000000002Q6VF78") {
      return { ok: false, value: false };
    }
    if (this.state.authorityContract !== null) {
      return { ok: false, value: false };
    }
    this.state.authorityContract = contractPrincipal;
    return { ok: true, value: true };
  }

  setRegistrationFee(newFee: number): Result<boolean> {
    if (!this.state.authorityContract) return { ok: false, value: false };
    this.state.registrationFee = newFee;
    return { ok: true, value: true };
  }

  registerMaterial(
    name: string,
    composition: string,
    decompRate: number,
    standard: string,
    description: string,
    materialType: string,
    envCondition: string,
    certLevel: number,
    location: string,
    unit: string,
    minDecompTime: number,
    maxDecompTime: number,
    supplier: string,
    costPerUnit: number,
    density: number,
    strength: number,
    flexibility: number
  ): Result<number> {
    if (this.state.nextMaterialId >= this.state.maxMaterials) return { ok: false, value: ERR_MAX_MATERIALS_EXCEEDED };
    if (!name || name.length > 100) return { ok: false, value: ERR_INVALID_NAME };
    if (!composition || composition.length > 200) return { ok: false, value: ERR_INVALID_COMPOSITION };
    if (decompRate <= 0 || decompRate > 100) return { ok: false, value: ERR_INVALID_DECOMP_RATE };
    if (!["ASTM D5511", "ISO 14855", "EN 13432"].includes(standard)) return { ok: false, value: ERR_INVALID_STANDARD };
    if (description.length > 500) return { ok: false, value: ERR_INVALID_DESCRIPTION };
    if (!["plastic", "paper", "composite"].includes(materialType)) return { ok: false, value: ERR_INVALID_MATERIAL_TYPE };
    if (!envCondition || envCondition.length > 100) return { ok: false, value: ERR_INVALID_ENV_CONDITION };
    if (certLevel > 5) return { ok: false, value: ERR_INVALID_CERT_LEVEL };
    if (!location || location.length > 100) return { ok: false, value: ERR_INVALID_LOCATION };
    if (!["kg", "liter", "meter"].includes(unit)) return { ok: false, value: ERR_INVALID_UNIT };
    if (minDecompTime <= 0) return { ok: false, value: ERR_INVALID_MIN_DECOMP_TIME };
    if (maxDecompTime <= 0) return { ok: false, value: ERR_INVALID_MAX_DECOMP_TIME };
    if (!supplier || supplier.length > 100) return { ok: false, value: ERR_INVALID_SUPPLIER };
    if (costPerUnit <= 0) return { ok: false, value: ERR_INVALID_COST };
    if (density <= 0) return { ok: false, value: ERR_INVALID_DENSITY };
    if (strength <= 0) return { ok: false, value: ERR_INVALID_STRENGTH };
    if (flexibility <= 0) return { ok: false, value: ERR_INVALID_FLEXIBILITY };
    if (!this.isVerifiedAuthority(this.caller).value) return { ok: false, value: ERR_NOT_AUTHORIZED };
    if (this.state.materialsByName.has(name)) return { ok: false, value: ERR_MATERIAL_ALREADY_EXISTS };
    if (!this.state.authorityContract) return { ok: false, value: ERR_AUTHORITY_NOT_VERIFIED };

    this.stxTransfers.push({ amount: this.state.registrationFee, from: this.caller, to: this.state.authorityContract });

    const id = this.state.nextMaterialId;
    const material: Material = {
      name,
      composition,
      decompRate,
      standard,
      description,
      timestamp: this.blockHeight,
      manufacturer: this.caller,
      materialType,
      envCondition,
      certLevel,
      location,
      unit,
      status: true,
      minDecompTime,
      maxDecompTime,
      supplier,
      costPerUnit,
      density,
      strength,
      flexibility,
    };
    this.state.materials.set(id, material);
    this.state.materialsByName.set(name, id);
    this.state.nextMaterialId++;
    return { ok: true, value: id };
  }

  getMaterial(id: number): Material | null {
    return this.state.materials.get(id) || null;
  }

  updateMaterial(id: number, updateName: string, updateDescription: string, updateDecompRate: number): Result<boolean> {
    const material = this.state.materials.get(id);
    if (!material) return { ok: false, value: false };
    if (material.manufacturer !== this.caller) return { ok: false, value: false };
    if (!updateName || updateName.length > 100) return { ok: false, value: false };
    if (updateDescription.length > 500) return { ok: false, value: false };
    if (updateDecompRate <= 0 || updateDecompRate > 100) return { ok: false, value: false };
    if (this.state.materialsByName.has(updateName) && this.state.materialsByName.get(updateName) !== id) {
      return { ok: false, value: false };
    }

    const updated: Material = {
      ...material,
      name: updateName,
      description: updateDescription,
      decompRate: updateDecompRate,
      timestamp: this.blockHeight,
    };
    this.state.materials.set(id, updated);
    this.state.materialsByName.delete(material.name);
    this.state.materialsByName.set(updateName, id);
    this.state.materialUpdates.set(id, {
      updateName,
      updateDescription,
      updateDecompRate,
      updateTimestamp: this.blockHeight,
      updater: this.caller,
    });
    return { ok: true, value: true };
  }

  getMaterialCount(): Result<number> {
    return { ok: true, value: this.state.nextMaterialId };
  }

  checkMaterialExistence(name: string): Result<boolean> {
    return { ok: true, value: this.state.materialsByName.has(name) };
  }
}

describe("MaterialRegistry", () => {
  let contract: MaterialRegistryMock;

  beforeEach(() => {
    contract = new MaterialRegistryMock();
    contract.reset();
  });

  it("registers a material successfully", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.registerMaterial(
      "BioPlastic",
      "PLA + Starch",
      90,
      "ASTM D5511",
      "Biodegradable plastic for packaging",
      "plastic",
      "Compost",
      3,
      "FactoryA",
      "kg",
      30,
      180,
      "SupplierX",
      5,
      900,
      1200,
      80
    );
    expect(result.ok).toBe(true);
    expect(result.value).toBe(0);

    const material = contract.getMaterial(0);
    expect(material?.name).toBe("BioPlastic");
    expect(material?.composition).toBe("PLA + Starch");
    expect(material?.decompRate).toBe(90);
    expect(material?.standard).toBe("ASTM D5511");
    expect(material?.description).toBe("Biodegradable plastic for packaging");
    expect(material?.materialType).toBe("plastic");
    expect(material?.envCondition).toBe("Compost");
    expect(material?.certLevel).toBe(3);
    expect(material?.location).toBe("FactoryA");
    expect(material?.unit).toBe("kg");
    expect(material?.minDecompTime).toBe(30);
    expect(material?.maxDecompTime).toBe(180);
    expect(material?.supplier).toBe("SupplierX");
    expect(material?.costPerUnit).toBe(5);
    expect(material?.density).toBe(900);
    expect(material?.strength).toBe(1200);
    expect(material?.flexibility).toBe(80);
    expect(contract.stxTransfers).toEqual([{ amount: 500, from: "ST1TEST", to: "ST2TEST" }]);
  });

  it("rejects duplicate material names", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.registerMaterial(
      "BioPlastic",
      "PLA + Starch",
      90,
      "ASTM D5511",
      "Biodegradable plastic for packaging",
      "plastic",
      "Compost",
      3,
      "FactoryA",
      "kg",
      30,
      180,
      "SupplierX",
      5,
      900,
      1200,
      80
    );
    const result = contract.registerMaterial(
      "BioPlastic",
      "Cellulose",
      95,
      "ISO 14855",
      "Paper-based material",
      "paper",
      "Soil",
      4,
      "FactoryB",
      "liter",
      60,
      360,
      "SupplierY",
      10,
      800,
      1000,
      90
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_MATERIAL_ALREADY_EXISTS);
  });

  it("rejects non-authorized caller", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.caller = "ST2FAKE";
    contract.authorities = new Set();
    const result = contract.registerMaterial(
      "BioPaper",
      "Cellulose",
      95,
      "ISO 14855",
      "Paper-based material",
      "paper",
      "Soil",
      4,
      "FactoryB",
      "liter",
      60,
      360,
      "SupplierY",
      10,
      800,
      1000,
      90
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_NOT_AUTHORIZED);
  });

  it("parses material name with Clarity", () => {
    const cv = stringUtf8CV("BioComposite");
    expect(cv.value).toBe("BioComposite");
  });

  it("rejects material registration without authority contract", () => {
    const result = contract.registerMaterial(
      "NoAuthMaterial",
      "PLA + Starch",
      90,
      "ASTM D5511",
      "Biodegradable plastic",
      "plastic",
      "Compost",
      3,
      "FactoryA",
      "kg",
      30,
      180,
      "SupplierX",
      5,
      900,
      1200,
      80
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_AUTHORITY_NOT_VERIFIED);
  });

  it("rejects invalid decomposition rate", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.registerMaterial(
      "InvalidRate",
      "PLA + Starch",
      101,
      "ASTM D5511",
      "Biodegradable plastic",
      "plastic",
      "Compost",
      3,
      "FactoryA",
      "kg",
      30,
      180,
      "SupplierX",
      5,
      900,
      1200,
      80
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_DECOMP_RATE);
  });

  it("rejects invalid standard", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.registerMaterial(
      "InvalidStd",
      "PLA + Starch",
      90,
      "INVALID",
      "Biodegradable plastic",
      "plastic",
      "Compost",
      3,
      "FactoryA",
      "kg",
      30,
      180,
      "SupplierX",
      5,
      900,
      1200,
      80
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_STANDARD);
  });

  it("updates a material successfully", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.registerMaterial(
      "OldMaterial",
      "PLA + Starch",
      90,
      "ASTM D5511",
      "Old description",
      "plastic",
      "Compost",
      3,
      "FactoryA",
      "kg",
      30,
      180,
      "SupplierX",
      5,
      900,
      1200,
      80
    );
    const result = contract.updateMaterial(0, "NewMaterial", "New description", 95);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    const material = contract.getMaterial(0);
    expect(material?.name).toBe("NewMaterial");
    expect(material?.description).toBe("New description");
    expect(material?.decompRate).toBe(95);
    const update = contract.state.materialUpdates.get(0);
    expect(update?.updateName).toBe("NewMaterial");
    expect(update?.updateDescription).toBe("New description");
    expect(update?.updateDecompRate).toBe(95);
    expect(update?.updater).toBe("ST1TEST");
  });

  it("rejects update for non-existent material", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.updateMaterial(99, "NewMaterial", "New description", 95);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(false);
  });

  it("rejects update by non-manufacturer", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.registerMaterial(
      "TestMaterial",
      "PLA + Starch",
      90,
      "ASTM D5511",
      "Test description",
      "plastic",
      "Compost",
      3,
      "FactoryA",
      "kg",
      30,
      180,
      "SupplierX",
      5,
      900,
      1200,
      80
    );
    contract.caller = "ST3FAKE";
    const result = contract.updateMaterial(0, "NewMaterial", "New description", 95);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(false);
  });

  it("sets registration fee successfully", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.setRegistrationFee(1000);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    expect(contract.state.registrationFee).toBe(1000);
    contract.registerMaterial(
      "TestMaterial",
      "PLA + Starch",
      90,
      "ASTM D5511",
      "Test description",
      "plastic",
      "Compost",
      3,
      "FactoryA",
      "kg",
      30,
      180,
      "SupplierX",
      5,
      900,
      1200,
      80
    );
    expect(contract.stxTransfers).toEqual([{ amount: 1000, from: "ST1TEST", to: "ST2TEST" }]);
  });

  it("rejects registration fee change without authority contract", () => {
    const result = contract.setRegistrationFee(1000);
    expect(result.ok).toBe(false);
    expect(result.value).toBe(false);
  });

  it("returns correct material count", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.registerMaterial(
      "Material1",
      "PLA + Starch",
      90,
      "ASTM D5511",
      "Description1",
      "plastic",
      "Compost",
      3,
      "FactoryA",
      "kg",
      30,
      180,
      "SupplierX",
      5,
      900,
      1200,
      80
    );
    contract.registerMaterial(
      "Material2",
      "Cellulose",
      95,
      "ISO 14855",
      "Description2",
      "paper",
      "Soil",
      4,
      "FactoryB",
      "liter",
      60,
      360,
      "SupplierY",
      10,
      800,
      1000,
      90
    );
    const result = contract.getMaterialCount();
    expect(result.ok).toBe(true);
    expect(result.value).toBe(2);
  });

  it("checks material existence correctly", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.registerMaterial(
      "TestMaterial",
      "PLA + Starch",
      90,
      "ASTM D5511",
      "Test description",
      "plastic",
      "Compost",
      3,
      "FactoryA",
      "kg",
      30,
      180,
      "SupplierX",
      5,
      900,
      1200,
      80
    );
    const result = contract.checkMaterialExistence("TestMaterial");
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    const result2 = contract.checkMaterialExistence("NonExistent");
    expect(result2.ok).toBe(true);
    expect(result2.value).toBe(false);
  });

  it("parses material parameters with Clarity types", () => {
    const name = stringUtf8CV("TestMaterial");
    const decompRate = uintCV(90);
    const certLevel = uintCV(3);
    expect(name.value).toBe("TestMaterial");
    expect(decompRate.value).toEqual(BigInt(90));
    expect(certLevel.value).toEqual(BigInt(3));
  });

  it("rejects material registration with empty name", () => {
    contract.setAuthorityContract("ST2TEST");
    const result = contract.registerMaterial(
      "",
      "PLA + Starch",
      90,
      "ASTM D5511",
      "Biodegradable plastic",
      "plastic",
      "Compost",
      3,
      "FactoryA",
      "kg",
      30,
      180,
      "SupplierX",
      5,
      900,
      1200,
      80
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_INVALID_NAME);
  });

  it("rejects material registration with max materials exceeded", () => {
    contract.setAuthorityContract("ST2TEST");
    contract.state.maxMaterials = 1;
    contract.registerMaterial(
      "Material1",
      "PLA + Starch",
      90,
      "ASTM D5511",
      "Description1",
      "plastic",
      "Compost",
      3,
      "FactoryA",
      "kg",
      30,
      180,
      "SupplierX",
      5,
      900,
      1200,
      80
    );
    const result = contract.registerMaterial(
      "Material2",
      "Cellulose",
      95,
      "ISO 14855",
      "Description2",
      "paper",
      "Soil",
      4,
      "FactoryB",
      "liter",
      60,
      360,
      "SupplierY",
      10,
      800,
      1000,
      90
    );
    expect(result.ok).toBe(false);
    expect(result.value).toBe(ERR_MAX_MATERIALS_EXCEEDED);
  });

  it("sets authority contract successfully", () => {
    const result = contract.setAuthorityContract("ST2TEST");
    expect(result.ok).toBe(true);
    expect(result.value).toBe(true);
    expect(contract.state.authorityContract).toBe("ST2TEST");
  });

  it("rejects invalid authority contract", () => {
    const result = contract.setAuthorityContract("SP000000000000000000002Q6VF78");
    expect(result.ok).toBe(false);
    expect(result.value).toBe(false);
  });
});