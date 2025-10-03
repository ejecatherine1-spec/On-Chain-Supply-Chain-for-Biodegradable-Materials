(define-constant ERR-NOT-AUTHORIZED u100)
(define-constant ERR-INVALID-COMPOSITION u101)
(define-constant ERR-INVALID-DECOMP-RATE u102)
(define-constant ERR-INVALID-STANDARD u103)
(define-constant ERR-INVALID-NAME u104)
(define-constant ERR-INVALID-DESCRIPTION u105)
(define-constant ERR-MATERIAL-ALREADY-EXISTS u106)
(define-constant ERR-MATERIAL-NOT-FOUND u107)
(define-constant ERR-INVALID-TIMESTAMP u108)
(define-constant ERR-AUTHORITY-NOT-VERIFIED u109)
(define-constant ERR-INVALID-MIN-DECOMP-TIME u110)
(define-constant ERR-INVALID-MAX-DECOMP-TIME u111)
(define-constant ERR-UPDATE-NOT-ALLOWED u112)
(define-constant ERR-INVALID-UPDATE-PARAM u113)
(define-constant ERR-MAX-MATERIALS-EXCEEDED u114)
(define-constant ERR-INVALID-MATERIAL-TYPE u115)
(define-constant ERR-INVALID-ENV-CONDITION u116)
(define-constant ERR-INVALID-CERT-LEVEL u117)
(define-constant ERR-INVALID-LOCATION u118)
(define-constant ERR-INVALID-UNIT u119)
(define-constant ERR-INVALID-STATUS u120)
(define-constant ERR-INVALID-SUPPLIER u121)
(define-constant ERR-INVALID-COST u122)
(define-constant ERR-INVALID-DENSITY u123)
(define-constant ERR-INVALID-STRENGTH u124)
(define-constant ERR-INVALID-FLEXIBILITY u125)

(define-data-var next-material-id uint u0)
(define-data-var max-materials uint u5000)
(define-data-var registration-fee uint u500)
(define-data-var authority-contract (optional principal) none)

(define-map materials
  uint
  {
    name: (string-utf8 100),
    composition: (string-utf8 200),
    decomp-rate: uint,
    standard: (string-utf8 50),
    description: (string-utf8 500),
    timestamp: uint,
    manufacturer: principal,
    material-type: (string-utf8 50),
    env-condition: (string-utf8 100),
    cert-level: uint,
    location: (string-utf8 100),
    unit: (string-utf8 20),
    status: bool,
    min-decomp-time: uint,
    max-decomp-time: uint,
    supplier: (string-utf8 100),
    cost-per-unit: uint,
    density: uint,
    strength: uint,
    flexibility: uint
  }
)

(define-map materials-by-name
  (string-utf8 100)
  uint)

(define-map material-updates
  uint
  {
    update-name: (string-utf8 100),
    update-description: (string-utf8 500),
    update-decomp-rate: uint,
    update-timestamp: uint,
    updater: principal
  }
)

(define-read-only (get-material (id uint))
  (map-get? materials id)
)

(define-read-only (get-material-updates (id uint))
  (map-get? material-updates id)
)

(define-read-only (is-material-registered (name (string-utf8 100)))
  (is-some (map-get? materials-by-name name))
)

(define-private (validate-name (name (string-utf8 100)))
  (if (and (> (len name) u0) (<= (len name) u100))
      (ok true)
      (err ERR-INVALID-NAME))
)

(define-private (validate-composition (comp (string-utf8 200)))
  (if (and (> (len comp) u0) (<= (len comp) u200))
      (ok true)
      (err ERR-INVALID-COMPOSITION))
)

(define-private (validate-decomp-rate (rate uint))
  (if (and (> rate u0) (<= rate u100))
      (ok true)
      (err ERR-INVALID-DECOMP-RATE))
)

(define-private (validate-standard (std (string-utf8 50)))
  (if (or (is-eq std "ASTM D5511") (is-eq std "ISO 14855") (is-eq std "EN 13432"))
      (ok true)
      (err ERR-INVALID-STANDARD))
)

(define-private (validate-description (desc (string-utf8 500)))
  (if (<= (len desc) u500)
      (ok true)
      (err ERR-INVALID-DESCRIPTION))
)

(define-private (validate-timestamp (ts uint))
  (if (>= ts block-height)
      (ok true)
      (err ERR-INVALID-TIMESTAMP))
)

(define-private (validate-material-type (type (string-utf8 50)))
  (if (or (is-eq type "plastic") (is-eq type "paper") (is-eq type "composite"))
      (ok true)
      (err ERR-INVALID-MATERIAL-TYPE))
)

(define-private (validate-env-condition (cond (string-utf8 100)))
  (if (and (> (len cond) u0) (<= (len cond) u100))
      (ok true)
      (err ERR-INVALID-ENV-CONDITION))
)

(define-private (validate-cert-level (level uint))
  (if (<= level u5)
      (ok true)
      (err ERR-INVALID-CERT-LEVEL))
)

(define-private (validate-location (loc (string-utf8 100)))
  (if (and (> (len loc) u0) (<= (len loc) u100))
      (ok true)
      (err ERR-INVALID-LOCATION))
)

(define-private (validate-unit (unit (string-utf8 20)))
  (if (or (is-eq unit "kg") (is-eq unit "liter") (is-eq unit "meter"))
      (ok true)
      (err ERR-INVALID-UNIT))
)

(define-private (validate-min-decomp-time (min uint))
  (if (> min u0)
      (ok true)
      (err ERR-INVALID-MIN-DECOMP-TIME))
)

(define-private (validate-max-decomp-time (max uint))
  (if (> max u0)
      (ok true)
      (err ERR-INVALID-MAX-DECOMP-TIME))
)

(define-private (validate-supplier (sup (string-utf8 100)))
  (if (and (> (len sup) u0) (<= (len sup) u100))
      (ok true)
      (err ERR-INVALID-SUPPLIER))
)

(define-private (validate-cost-per-unit (cost uint))
  (if (> cost u0)
      (ok true)
      (err ERR-INVALID-COST))
)

(define-private (validate-density (dens uint))
  (if (> dens u0)
      (ok true)
      (err ERR-INVALID-DENSITY))
)

(define-private (validate-strength (str uint))
  (if (> str u0)
      (ok true)
      (err ERR-INVALID-STRENGTH))
)

(define-private (validate-flexibility (flex uint))
  (if (> flex u0)
      (ok true)
      (err ERR-INVALID-FLEXIBILITY))
)

(define-private (validate-principal (p principal))
  (if (not (is-eq p 'SP000000000000000000002Q6VF78))
      (ok true)
      (err ERR-NOT-AUTHORIZED))
)

(define-public (set-authority-contract (contract-principal principal))
  (begin
    (try! (validate-principal contract-principal))
    (asserts! (is-none (var-get authority-contract)) (err ERR-AUTHORITY-NOT-VERIFIED))
    (var-set authority-contract (some contract-principal))
    (ok true)
  )
)

(define-public (set-max-materials (new-max uint))
  (begin
    (asserts! (> new-max u0) (err ERR-INVALID-UPDATE-PARAM))
    (asserts! (is-some (var-get authority-contract)) (err ERR-AUTHORITY-NOT-VERIFIED))
    (var-set max-materials new-max)
    (ok true)
  )
)

(define-public (set-registration-fee (new-fee uint))
  (begin
    (asserts! (>= new-fee u0) (err ERR-INVALID-UPDATE-PARAM))
    (asserts! (is-some (var-get authority-contract)) (err ERR-AUTHORITY-NOT-VERIFIED))
    (var-set registration-fee new-fee)
    (ok true)
  )
)

(define-public (register-material
  (material-name (string-utf8 100))
  (composition (string-utf8 200))
  (decomp-rate uint)
  (standard (string-utf8 50))
  (description (string-utf8 500))
  (material-type (string-utf8 50))
  (env-condition (string-utf8 100))
  (cert-level uint)
  (location (string-utf8 100))
  (unit (string-utf8 20))
  (min-decomp-time uint)
  (max-decomp-time uint)
  (supplier (string-utf8 100))
  (cost-per-unit uint)
  (density uint)
  (strength uint)
  (flexibility uint)
)
  (let (
        (next-id (var-get next-material-id))
        (current-max (var-get max-materials))
        (authority (var-get authority-contract))
      )
    (asserts! (< next-id current-max) (err ERR-MAX-MATERIALS-EXCEEDED))
    (try! (validate-name material-name))
    (try! (validate-composition composition))
    (try! (validate-decomp-rate decomp-rate))
    (try! (validate-standard standard))
    (try! (validate-description description))
    (try! (validate-material-type material-type))
    (try! (validate-env-condition env-condition))
    (try! (validate-cert-level cert-level))
    (try! (validate-location location))
    (try! (validate-unit unit))
    (try! (validate-min-decomp-time min-decomp-time))
    (try! (validate-max-decomp-time max-decomp-time))
    (try! (validate-supplier supplier))
    (try! (validate-cost-per-unit cost-per-unit))
    (try! (validate-density density))
    (try! (validate-strength strength))
    (try! (validate-flexibility flexibility))
    (asserts! (is-none (map-get? materials-by-name material-name)) (err ERR-MATERIAL-ALREADY-EXISTS))
    (let ((authority-recipient (unwrap! authority (err ERR-AUTHORITY-NOT-VERIFIED))))
      (try! (stx-transfer? (var-get registration-fee) tx-sender authority-recipient))
    )
    (map-set materials next-id
      {
        name: material-name,
        composition: composition,
        decomp-rate: decomp-rate,
        standard: standard,
        description: description,
        timestamp: block-height,
        manufacturer: tx-sender,
        material-type: material-type,
        env-condition: env-condition,
        cert-level: cert-level,
        location: location,
        unit: unit,
        status: true,
        min-decomp-time: min-decomp-time,
        max-decomp-time: max-decomp-time,
        supplier: supplier,
        cost-per-unit: cost-per-unit,
        density: density,
        strength: strength,
        flexibility: flexibility
      }
    )
    (map-set materials-by-name material-name next-id)
    (var-set next-material-id (+ next-id u1))
    (print { event: "material-registered", id: next-id })
    (ok next-id)
  )
)

(define-public (update-material
  (material-id uint)
  (update-name (string-utf8 100))
  (update-description (string-utf8 500))
  (update-decomp-rate uint)
)
  (let ((material (map-get? materials material-id)))
    (match material
      m
        (begin
          (asserts! (is-eq (get manufacturer m) tx-sender) (err ERR-NOT-AUTHORIZED))
          (try! (validate-name update-name))
          (try! (validate-description update-description))
          (try! (validate-decomp-rate update-decomp-rate))
          (let ((existing (map-get? materials-by-name update-name)))
            (match existing
              existing-id
                (asserts! (is-eq existing-id material-id) (err ERR-MATERIAL-ALREADY-EXISTS))
              (begin true)
            )
          )
          (let ((old-name (get name m)))
            (if (is-eq old-name update-name)
                (ok true)
                (begin
                  (map-delete materials-by-name old-name)
                  (map-set materials-by-name update-name material-id)
                  (ok true)
                )
            )
          )
          (map-set materials material-id
            {
              name: update-name,
              composition: (get composition m),
              decomp-rate: update-decomp-rate,
              standard: (get standard m),
              description: update-description,
              timestamp: block-height,
              manufacturer: (get manufacturer m),
              material-type: (get material-type m),
              env-condition: (get env-condition m),
              cert-level: (get cert-level m),
              location: (get location m),
              unit: (get unit m),
              status: (get status m),
              min-decomp-time: (get min-decomp-time m),
              max-decomp-time: (get max-decomp-time m),
              supplier: (get supplier m),
              cost-per-unit: (get cost-per-unit m),
              density: (get density m),
              strength: (get strength m),
              flexibility: (get flexibility m)
            }
          )
          (map-set material-updates material-id
            {
              update-name: update-name,
              update-description: update-description,
              update-decomp-rate: update-decomp-rate,
              update-timestamp: block-height,
              updater: tx-sender
            }
          )
          (print { event: "material-updated", id: material-id })
          (ok true)
        )
      (err ERR-MATERIAL-NOT-FOUND)
    )
  )
)

(define-public (get-material-count)
  (ok (var-get next-material-id))
)

(define-public (check-material-existence (name (string-utf8 100)))
  (ok (is-material-registered name))
)