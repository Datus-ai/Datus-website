window.LAKESHORE_DEMO_DATA = {
  "model": "lakeshore_retail",
  "generated_at_utc": "2026-12-07T08:22:53+00:00",
  "source": "DOSI 0.2.2 against the Lakeshore Retail StarRocks sample",
  "results": {
    "sales_totals": {
      "rows": [
        {
          "net_sales": 75901.99,
          "sales_cost": 39414.95,
          "gross_margin_amount": 36487.04,
          "gross_margin_ratio": 0.48071256,
          "total_discount": 3989.52,
          "sale_line_count": 1344,
          "units_sold": 10649
        }
      ],
      "sql": "SELECT SUM(sales.net_sales_amount) AS net_sales, SUM(sales.cost_amount) AS sales_cost, SUM(sales.net_sales_amount) - SUM(sales.cost_amount) AS gross_margin_amount, (SUM(sales.net_sales_amount) - SUM(sales.cost_amount)) / NULLIF(SUM(sales.net_sales_amount), 0) AS gross_margin_ratio, SUM(sales.discount_amount) AS total_discount, COUNT(sales.sale_id) AS sale_line_count, SUM(sales.units) AS units_sold FROM lakeshore_retail.lakeshore_sales AS sales",
      "request": [
        "query",
        "--metrics",
        "net_sales,sales_cost,gross_margin_amount,gross_margin_ratio,total_discount,sale_line_count,units_sold"
      ]
    },
    "sales_by_region": {
      "rows": [
        {
          "region": "East",
          "net_sales": 25612.8,
          "gross_margin_ratio": 0.48092165
        },
        {
          "region": "Central",
          "net_sales": 12811.47,
          "gross_margin_ratio": 0.4784088
        },
        {
          "region": "West",
          "net_sales": 37477.72,
          "gross_margin_ratio": 0.48135719
        }
      ],
      "sql": "SELECT locations.region AS region, SUM(sales.net_sales_amount) AS net_sales, (SUM(sales.net_sales_amount) - SUM(sales.cost_amount)) / NULLIF(SUM(sales.net_sales_amount), 0) AS gross_margin_ratio FROM lakeshore_retail.lakeshore_sales AS sales LEFT JOIN lakeshore_retail.lakeshore_locations AS locations ON sales.store_id = locations.location_id GROUP BY locations.region",
      "request": [
        "query",
        "--metrics",
        "net_sales,gross_margin_ratio",
        "--group-by",
        "locations.region"
      ]
    },
    "sales_by_category": {
      "rows": [
        {
          "category": "Frozen",
          "net_sales": 27136.48,
          "gross_margin_ratio": 0.50554751,
          "units_sold": 4024,
          "total_discount": 1391.18
        },
        {
          "category": "Dairy",
          "net_sales": 5469.69,
          "gross_margin_ratio": 0.47052758,
          "units_sold": 1347,
          "total_discount": 308.94
        },
        {
          "category": "Produce",
          "net_sales": 6660.43,
          "gross_margin_ratio": 0.4987711,
          "units_sold": 1284,
          "total_discount": 388.73
        },
        {
          "category": "Household",
          "net_sales": 16744.77,
          "gross_margin_ratio": 0.41808696,
          "units_sold": 1344,
          "total_discount": 713.79
        },
        {
          "category": "Grocery",
          "net_sales": 19890.62,
          "gross_margin_ratio": 0.49630529,
          "units_sold": 2650,
          "total_discount": 1186.88
        }
      ],
      "sql": "SELECT products.category AS category, SUM(sales.net_sales_amount) AS net_sales, (SUM(sales.net_sales_amount) - SUM(sales.cost_amount)) / NULLIF(SUM(sales.net_sales_amount), 0) AS gross_margin_ratio, SUM(sales.units) AS units_sold, SUM(sales.discount_amount) AS total_discount FROM lakeshore_retail.lakeshore_sales AS sales LEFT JOIN lakeshore_retail.lakeshore_products AS products ON sales.product_id = products.product_id GROUP BY products.category",
      "request": [
        "query",
        "--metrics",
        "net_sales,gross_margin_ratio,units_sold,total_discount",
        "--group-by",
        "products.category"
      ]
    },
    "sales_by_store": {
      "rows": [
        {
          "name": "Boston Market",
          "net_sales": 12566.27,
          "gross_margin_ratio": 0.48195049
        },
        {
          "name": "Denver Market",
          "net_sales": 12811.47,
          "gross_margin_ratio": 0.4784088
        },
        {
          "name": "New York Market",
          "net_sales": 13046.53,
          "gross_margin_ratio": 0.47993068
        },
        {
          "name": "Portland Market",
          "net_sales": 12114.95,
          "gross_margin_ratio": 0.48494216
        },
        {
          "name": "Seattle Market",
          "net_sales": 12708.79,
          "gross_margin_ratio": 0.47753877
        },
        {
          "name": "San Francisco Market",
          "net_sales": 12653.98,
          "gross_margin_ratio": 0.48175989
        }
      ],
      "sql": "SELECT locations.name AS name, SUM(sales.net_sales_amount) AS net_sales, (SUM(sales.net_sales_amount) - SUM(sales.cost_amount)) / NULLIF(SUM(sales.net_sales_amount), 0) AS gross_margin_ratio FROM lakeshore_retail.lakeshore_sales AS sales LEFT JOIN lakeshore_retail.lakeshore_locations AS locations ON sales.store_id = locations.location_id GROUP BY locations.name",
      "request": [
        "query",
        "--metrics",
        "net_sales,gross_margin_ratio",
        "--group-by",
        "locations.name"
      ]
    },
    "inventory_totals": {
      "rows": [
        {
          "on_shelf_availability_ratio": 0.9623251,
          "below_safety_stock_positions": 3,
          "inventory_shortfall_units": 35
        }
      ],
      "sql": "SELECT 1.0 * SUM(inventory_positions.shelf_available_units) / NULLIF(SUM(inventory_positions.shelf_capacity_units), 0) AS on_shelf_availability_ratio, COUNT(CASE WHEN (inventory_positions.on_hand_quantity < inventory_positions.safety_stock_quantity) = TRUE THEN 1 END) AS below_safety_stock_positions, SUM(CASE WHEN inventory_positions.on_hand_quantity < inventory_positions.safety_stock_quantity THEN inventory_positions.safety_stock_quantity - inventory_positions.on_hand_quantity ELSE 0 END) AS inventory_shortfall_units FROM (SELECT *, on_hand_quantity < safety_stock_quantity AS below_safety_stock FROM lakeshore_retail.lakeshore_inventory_positions) AS inventory_positions",
      "request": [
        "query",
        "--metrics",
        "on_shelf_availability_ratio,below_safety_stock_positions,inventory_shortfall_units"
      ]
    },
    "inventory_by_store": {
      "rows": [
        {
          "name": "Boston Market",
          "on_shelf_availability_ratio": 1.0,
          "below_safety_stock_positions": 0,
          "inventory_shortfall_units": 0
        },
        {
          "name": "Denver Market",
          "on_shelf_availability_ratio": 0.9261745,
          "below_safety_stock_positions": 1,
          "inventory_shortfall_units": 11
        },
        {
          "name": "New York Market",
          "on_shelf_availability_ratio": 1.0,
          "below_safety_stock_positions": 0,
          "inventory_shortfall_units": 0
        },
        {
          "name": "Portland Market",
          "on_shelf_availability_ratio": 0.9210526,
          "below_safety_stock_positions": 1,
          "inventory_shortfall_units": 12
        },
        {
          "name": "Seattle Market",
          "on_shelf_availability_ratio": 0.9254658,
          "below_safety_stock_positions": 1,
          "inventory_shortfall_units": 12
        },
        {
          "name": "San Francisco Market",
          "on_shelf_availability_ratio": 1.0,
          "below_safety_stock_positions": 0,
          "inventory_shortfall_units": 0
        }
      ],
      "sql": "SELECT locations.name AS name, 1.0 * SUM(inventory_positions.shelf_available_units) / NULLIF(SUM(inventory_positions.shelf_capacity_units), 0) AS on_shelf_availability_ratio, COUNT(CASE WHEN (inventory_positions.on_hand_quantity < inventory_positions.safety_stock_quantity) = TRUE THEN 1 END) AS below_safety_stock_positions, SUM(CASE WHEN inventory_positions.on_hand_quantity < inventory_positions.safety_stock_quantity THEN inventory_positions.safety_stock_quantity - inventory_positions.on_hand_quantity ELSE 0 END) AS inventory_shortfall_units FROM (SELECT *, on_hand_quantity < safety_stock_quantity AS below_safety_stock FROM lakeshore_retail.lakeshore_inventory_positions) AS inventory_positions LEFT JOIN lakeshore_retail.lakeshore_locations AS locations ON inventory_positions.store_id = locations.location_id GROUP BY locations.name",
      "request": [
        "query",
        "--metrics",
        "on_shelf_availability_ratio,below_safety_stock_positions,inventory_shortfall_units",
        "--group-by",
        "locations.name"
      ]
    },
    "frozen_inventory_by_store": {
      "rows": [
        {
          "name": "Boston Market",
          "on_shelf_availability_ratio": 1.0,
          "below_safety_stock_positions": 0
        },
        {
          "name": "Denver Market",
          "on_shelf_availability_ratio": 0.7924528,
          "below_safety_stock_positions": 1
        },
        {
          "name": "New York Market",
          "on_shelf_availability_ratio": 1.0,
          "below_safety_stock_positions": 0
        },
        {
          "name": "Portland Market",
          "on_shelf_availability_ratio": 0.755102,
          "below_safety_stock_positions": 1
        },
        {
          "name": "Seattle Market",
          "on_shelf_availability_ratio": 0.7777778,
          "below_safety_stock_positions": 1
        },
        {
          "name": "San Francisco Market",
          "on_shelf_availability_ratio": 1.0,
          "below_safety_stock_positions": 0
        }
      ],
      "sql": "SELECT locations.name AS name, 1.0 * SUM(inventory_positions.shelf_available_units) / NULLIF(SUM(inventory_positions.shelf_capacity_units), 0) AS on_shelf_availability_ratio, COUNT(CASE WHEN (inventory_positions.on_hand_quantity < inventory_positions.safety_stock_quantity) = TRUE THEN 1 END) AS below_safety_stock_positions FROM (SELECT *, on_hand_quantity < safety_stock_quantity AS below_safety_stock FROM lakeshore_retail.lakeshore_inventory_positions) AS inventory_positions LEFT JOIN lakeshore_retail.lakeshore_locations AS locations ON inventory_positions.store_id = locations.location_id LEFT JOIN lakeshore_retail.lakeshore_products AS products ON inventory_positions.product_id = products.product_id WHERE products.storage_class = 'FROZEN' GROUP BY locations.name",
      "request": [
        "query",
        "--metrics",
        "on_shelf_availability_ratio,below_safety_stock_positions",
        "--group-by",
        "locations.name",
        "--context-filter",
        "products.storage_class = 'FROZEN'"
      ]
    },
    "stores": {
      "rows": [
        {
          "name": "Boston Market",
          "region": "East",
          "priority_tier": "Tier 1"
        },
        {
          "name": "Denver Market",
          "region": "Central",
          "priority_tier": "Tier 2"
        },
        {
          "name": "New York Market",
          "region": "East",
          "priority_tier": "Tier 2"
        },
        {
          "name": "Portland Market",
          "region": "West",
          "priority_tier": "Tier 1"
        },
        {
          "name": "Seattle Market",
          "region": "West",
          "priority_tier": "Tier 1"
        },
        {
          "name": "San Francisco Market",
          "region": "West",
          "priority_tier": "Tier 1"
        }
      ],
      "sql": "SELECT locations.name AS name, locations.region AS region, locations.priority_tier AS priority_tier FROM lakeshore_retail.lakeshore_locations AS locations WHERE COALESCE((locations.location_type = 'STORE'), FALSE) = TRUE LIMIT 100",
      "request": [
        "select",
        "--from",
        "Store",
        "--fields",
        "Store.name,Store.region,Store.priority_tier",
        "--limit",
        "100"
      ]
    },
    "frozen_products": {
      "rows": [
        {
          "product_name": "Vanilla Bean Ice Cream",
          "storage_class": "FROZEN",
          "maximum_storage_temp_c": -18
        },
        {
          "product_name": "Four Cheese Pizza",
          "storage_class": "FROZEN",
          "maximum_storage_temp_c": -18
        },
        {
          "product_name": "Wild Blueberries",
          "storage_class": "FROZEN",
          "maximum_storage_temp_c": -18
        }
      ],
      "sql": "SELECT products.product_name AS product_name, products.storage_class AS storage_class, products.maximum_storage_temp_c AS maximum_storage_temp_c FROM lakeshore_retail.lakeshore_products AS products WHERE products.storage_class = 'FROZEN' LIMIT 100",
      "request": [
        "select",
        "--from",
        "products",
        "--fields",
        "product_name,storage_class,maximum_storage_temp_c",
        "--where",
        "products.storage_class = 'FROZEN'",
        "--limit",
        "100"
      ]
    },
    "shipments_by_destination": {
      "rows": [
        {
          "name": "Boston Market",
          "shipment_count": 1,
          "shipped_units": 30
        },
        {
          "name": "Denver Market",
          "shipment_count": 2,
          "shipped_units": 38
        },
        {
          "name": "New York Market",
          "shipment_count": 1,
          "shipped_units": 28
        },
        {
          "name": "Portland Market",
          "shipment_count": 1,
          "shipped_units": 20
        },
        {
          "name": "Seattle Market",
          "shipment_count": 2,
          "shipped_units": 64
        },
        {
          "name": "San Francisco Market",
          "shipment_count": 1,
          "shipped_units": 18
        }
      ],
      "sql": "SELECT locations.name AS name, COUNT(shipments.shipment_id) AS shipment_count, SUM(shipments.quantity) AS shipped_units FROM (SELECT *, UNIX_TIMESTAMP(estimated_arrival) - UNIX_TIMESTAMP(scheduled_arrival) > 14400 AS late_replenishment FROM lakeshore_retail.lakeshore_shipments) AS shipments LEFT JOIN lakeshore_retail.lakeshore_locations AS locations ON shipments.to_store_id = locations.location_id GROUP BY locations.name",
      "request": [
        "query",
        "--metrics",
        "shipment_count,shipped_units",
        "--group-by",
        "shipments_to_destinations.name"
      ]
    },
    "inbound_shipments": {
      "rows": [
        {
          "shipment_id": "SH-1001",
          "shipments_to_destinations__name": "Seattle Market",
          "shipments_to_products__product_name": "Vanilla Bean Ice Cream",
          "scheduled_arrival": "2026-08-28 21:00:00",
          "estimated_arrival": "2026-08-29 02:00:00"
        },
        {
          "shipment_id": "SH-1002",
          "shipments_to_destinations__name": "Portland Market",
          "shipments_to_products__product_name": "Vanilla Bean Ice Cream",
          "scheduled_arrival": "2026-08-28 23:00:00",
          "estimated_arrival": "2026-08-29 00:00:00"
        },
        {
          "shipment_id": "SH-1003",
          "shipments_to_destinations__name": "San Francisco Market",
          "shipments_to_products__product_name": "Vanilla Bean Ice Cream",
          "scheduled_arrival": "2026-08-29 04:00:00",
          "estimated_arrival": "2026-08-29 05:00:00"
        },
        {
          "shipment_id": "SH-1004",
          "shipments_to_destinations__name": "Denver Market",
          "shipments_to_products__product_name": "Vanilla Bean Ice Cream",
          "scheduled_arrival": "2026-08-28 22:00:00",
          "estimated_arrival": "2026-08-29 01:00:00"
        },
        {
          "shipment_id": "SH-1005",
          "shipments_to_destinations__name": "Boston Market",
          "shipments_to_products__product_name": "Organic Whole Milk",
          "scheduled_arrival": "2026-08-29 03:00:00",
          "estimated_arrival": "2026-08-29 03:00:00"
        },
        {
          "shipment_id": "SH-1006",
          "shipments_to_destinations__name": "New York Market",
          "shipments_to_products__product_name": "Garden Salad Kit",
          "scheduled_arrival": "2026-08-29 01:00:00",
          "estimated_arrival": "2026-08-29 02:00:00"
        },
        {
          "shipment_id": "SH-1007",
          "shipments_to_destinations__name": "Seattle Market",
          "shipments_to_products__product_name": "Medium Roast Coffee",
          "scheduled_arrival": "2026-08-29 13:00:00",
          "estimated_arrival": "2026-08-29 13:00:00"
        },
        {
          "shipment_id": "SH-1008",
          "shipments_to_destinations__name": "Denver Market",
          "shipments_to_products__product_name": "Four Cheese Pizza",
          "scheduled_arrival": "2026-08-28 17:00:00",
          "estimated_arrival": "2026-08-28 18:00:00"
        }
      ],
      "sql": "SELECT shipments.shipment_id AS shipment_id, locations.name AS shipments_to_destinations__name, products.product_name AS shipments_to_products__product_name, shipments.scheduled_arrival AS scheduled_arrival, shipments.estimated_arrival AS estimated_arrival FROM (SELECT *, UNIX_TIMESTAMP(estimated_arrival) - UNIX_TIMESTAMP(scheduled_arrival) > 14400 AS late_replenishment FROM lakeshore_retail.lakeshore_shipments) AS shipments LEFT JOIN lakeshore_retail.lakeshore_locations AS locations ON shipments.to_store_id = locations.location_id LEFT JOIN lakeshore_retail.lakeshore_products AS products ON shipments.product_id = products.product_id LIMIT 100",
      "request": [
        "select",
        "--from",
        "Shipment",
        "--fields",
        "Shipment.id,Shipment.delivers_to.name,Shipment.contains_product.name,Shipment.scheduled_arrival,Shipment.estimated_arrival",
        "--limit",
        "100"
      ]
    },
    "telemetry_totals": {
      "rows": [
        {
          "above_safe_temp_readings": 24,
          "telemetry_reading_count": 3468
        }
      ],
      "sql": "SELECT COUNT(CASE WHEN refrigeration_telemetry.temperature_c > refrigeration_units.maximum_safe_temp_c THEN refrigeration_telemetry.telemetry_id END) AS above_safe_temp_readings, COUNT(refrigeration_telemetry.telemetry_id) AS telemetry_reading_count FROM lakeshore_retail.lakeshore_refrigeration_telemetry AS refrigeration_telemetry LEFT JOIN lakeshore_retail.lakeshore_refrigeration_units AS refrigeration_units ON refrigeration_telemetry.unit_id = refrigeration_units.unit_id",
      "request": [
        "query",
        "--metrics",
        "above_safe_temp_readings,telemetry_reading_count"
      ]
    },
    "telemetry_by_store": {
      "rows": [
        {
          "name": "Seattle Market",
          "above_safe_temp_readings": 8,
          "telemetry_reading_count": 578
        },
        {
          "name": "Portland Market",
          "above_safe_temp_readings": 0,
          "telemetry_reading_count": 578
        },
        {
          "name": "San Francisco Market",
          "above_safe_temp_readings": 8,
          "telemetry_reading_count": 578
        },
        {
          "name": "Denver Market",
          "above_safe_temp_readings": 8,
          "telemetry_reading_count": 578
        },
        {
          "name": "Boston Market",
          "above_safe_temp_readings": 0,
          "telemetry_reading_count": 578
        },
        {
          "name": "New York Market",
          "above_safe_temp_readings": 0,
          "telemetry_reading_count": 578
        }
      ],
      "sql": "SELECT locations.name AS name, COUNT(CASE WHEN refrigeration_telemetry.temperature_c > refrigeration_units.maximum_safe_temp_c THEN refrigeration_telemetry.telemetry_id END) AS above_safe_temp_readings, COUNT(refrigeration_telemetry.telemetry_id) AS telemetry_reading_count FROM lakeshore_retail.lakeshore_refrigeration_telemetry AS refrigeration_telemetry LEFT JOIN lakeshore_retail.lakeshore_refrigeration_units AS refrigeration_units ON refrigeration_telemetry.unit_id = refrigeration_units.unit_id LEFT JOIN lakeshore_retail.lakeshore_locations AS locations ON refrigeration_units.store_id = locations.location_id GROUP BY locations.name",
      "request": [
        "query",
        "--metrics",
        "above_safe_temp_readings,telemetry_reading_count",
        "--group-by",
        "locations.name"
      ]
    },
    "low_stock_rows": {
      "rows": [
        {
          "inventory_to_stores__name": "Denver Market",
          "inventory_to_stores__region": "Central",
          "inventory_to_stores__priority_tier": "Tier 2",
          "inventory_to_products__product_name": "Vanilla Bean Ice Cream",
          "inventory_to_products__storage_class": "FROZEN",
          "on_hand_quantity": 7,
          "safety_stock_quantity": 18,
          "snapshot_date_time": "2026-08-28 18:50:00"
        },
        {
          "inventory_to_stores__name": "Portland Market",
          "inventory_to_stores__region": "West",
          "inventory_to_stores__priority_tier": "Tier 1",
          "inventory_to_products__product_name": "Vanilla Bean Ice Cream",
          "inventory_to_products__storage_class": "FROZEN",
          "on_hand_quantity": 6,
          "safety_stock_quantity": 18,
          "snapshot_date_time": "2026-08-28 18:50:00"
        },
        {
          "inventory_to_stores__name": "Seattle Market",
          "inventory_to_stores__region": "West",
          "inventory_to_stores__priority_tier": "Tier 1",
          "inventory_to_products__product_name": "Vanilla Bean Ice Cream",
          "inventory_to_products__storage_class": "FROZEN",
          "on_hand_quantity": 8,
          "safety_stock_quantity": 20,
          "snapshot_date_time": "2026-08-28 18:50:00"
        }
      ],
      "sql": "SELECT locations.name AS inventory_to_stores__name, locations.region AS inventory_to_stores__region, locations.priority_tier AS inventory_to_stores__priority_tier, products.product_name AS inventory_to_products__product_name, products.storage_class AS inventory_to_products__storage_class, inventory_positions.on_hand_quantity AS on_hand_quantity, inventory_positions.safety_stock_quantity AS safety_stock_quantity, inventory_positions.snapshot_date_time AS snapshot_date_time FROM (SELECT *, on_hand_quantity < safety_stock_quantity AS below_safety_stock FROM lakeshore_retail.lakeshore_inventory_positions) AS inventory_positions LEFT JOIN lakeshore_retail.lakeshore_locations AS locations ON inventory_positions.store_id = locations.location_id LEFT JOIN lakeshore_retail.lakeshore_products AS products ON inventory_positions.product_id = products.product_id WHERE COALESCE((inventory_positions.below_safety_stock = TRUE), FALSE) = TRUE LIMIT 100",
      "request": [
        "select",
        "--from",
        "BelowSafetyStockPosition",
        "--fields",
        "BelowSafetyStockPosition.stocked_at.name,BelowSafetyStockPosition.stocked_at.region,BelowSafetyStockPosition.stocked_at.priority_tier,BelowSafetyStockPosition.for_product.name,BelowSafetyStockPosition.for_product.storage_class,BelowSafetyStockPosition.on_hand_quantity,BelowSafetyStockPosition.safety_stock_quantity,BelowSafetyStockPosition.snapshot_at",
        "--limit",
        "100"
      ]
    },
    "late_shipment_destinations": {
      "rows": [
        {
          "shipment_id": "SH-1001",
          "shipments_to_products__product_name": "Vanilla Bean Ice Cream",
          "shipments_to_destinations__name": "Seattle Market",
          "scheduled_arrival": "2026-08-28 21:00:00",
          "estimated_arrival": "2026-08-29 02:00:00"
        }
      ],
      "sql": "SELECT shipments.shipment_id AS shipment_id, products.product_name AS shipments_to_products__product_name, locations.name AS shipments_to_destinations__name, shipments.scheduled_arrival AS scheduled_arrival, shipments.estimated_arrival AS estimated_arrival FROM (SELECT *, UNIX_TIMESTAMP(estimated_arrival) - UNIX_TIMESTAMP(scheduled_arrival) > 14400 AS late_replenishment FROM lakeshore_retail.lakeshore_shipments) AS shipments LEFT JOIN lakeshore_retail.lakeshore_products AS products ON shipments.product_id = products.product_id LEFT JOIN lakeshore_retail.lakeshore_locations AS locations ON shipments.to_store_id = locations.location_id WHERE COALESCE((shipments.late_replenishment = TRUE), FALSE) = TRUE LIMIT 100",
      "request": [
        "select",
        "--from",
        "LateShipment",
        "--fields",
        "LateShipment.id,LateShipment.contains_product.name,LateShipment.delivers_to.name,LateShipment.scheduled_arrival,LateShipment.estimated_arrival",
        "--limit",
        "100"
      ]
    },
    "late_shipment_origins": {
      "rows": [
        {
          "shipment_id": "SH-1001",
          "shipments_to_origins__name": "Ontario Distribution Center"
        }
      ],
      "sql": "SELECT shipments.shipment_id AS shipment_id, locations.name AS shipments_to_origins__name FROM (SELECT *, UNIX_TIMESTAMP(estimated_arrival) - UNIX_TIMESTAMP(scheduled_arrival) > 14400 AS late_replenishment FROM lakeshore_retail.lakeshore_shipments) AS shipments LEFT JOIN lakeshore_retail.lakeshore_locations AS locations ON shipments.from_location_id = locations.location_id WHERE COALESCE((shipments.late_replenishment = TRUE), FALSE) = TRUE LIMIT 100",
      "request": [
        "select",
        "--from",
        "LateShipment",
        "--fields",
        "LateShipment.id,LateShipment.originates_at.name",
        "--limit",
        "100"
      ]
    },
    "high_temperature_rows": {
      "rows": [
        {
          "timestamp": "2026-08-28 18:10:00",
          "temperature_c": -14.18,
          "telemetry_to_units__unit_id": "RU-SEA-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Seattle Market"
        },
        {
          "timestamp": "2026-08-28 18:15:00",
          "temperature_c": -13.89,
          "telemetry_to_units__unit_id": "RU-SEA-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Seattle Market"
        },
        {
          "timestamp": "2026-08-28 18:20:00",
          "temperature_c": -13.7,
          "telemetry_to_units__unit_id": "RU-SEA-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Seattle Market"
        },
        {
          "timestamp": "2026-08-28 18:25:00",
          "temperature_c": -14.16,
          "telemetry_to_units__unit_id": "RU-SEA-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Seattle Market"
        },
        {
          "timestamp": "2026-08-28 18:30:00",
          "temperature_c": -13.86,
          "telemetry_to_units__unit_id": "RU-SEA-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Seattle Market"
        },
        {
          "timestamp": "2026-08-28 18:35:00",
          "temperature_c": -13.89,
          "telemetry_to_units__unit_id": "RU-SEA-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Seattle Market"
        },
        {
          "timestamp": "2026-08-28 18:40:00",
          "temperature_c": -13.86,
          "telemetry_to_units__unit_id": "RU-SEA-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Seattle Market"
        },
        {
          "timestamp": "2026-08-28 18:45:00",
          "temperature_c": -14.1,
          "telemetry_to_units__unit_id": "RU-SEA-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Seattle Market"
        },
        {
          "timestamp": "2026-08-28 17:30:00",
          "temperature_c": -13.66,
          "telemetry_to_units__unit_id": "RU-SFO-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "San Francisco Market"
        },
        {
          "timestamp": "2026-08-28 17:35:00",
          "temperature_c": -13.59,
          "telemetry_to_units__unit_id": "RU-SFO-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "San Francisco Market"
        },
        {
          "timestamp": "2026-08-28 17:40:00",
          "temperature_c": -13.35,
          "telemetry_to_units__unit_id": "RU-SFO-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "San Francisco Market"
        },
        {
          "timestamp": "2026-08-28 17:45:00",
          "temperature_c": -13.69,
          "telemetry_to_units__unit_id": "RU-SFO-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "San Francisco Market"
        },
        {
          "timestamp": "2026-08-28 17:50:00",
          "temperature_c": -13.69,
          "telemetry_to_units__unit_id": "RU-SFO-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "San Francisco Market"
        },
        {
          "timestamp": "2026-08-28 17:55:00",
          "temperature_c": -13.25,
          "telemetry_to_units__unit_id": "RU-SFO-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "San Francisco Market"
        },
        {
          "timestamp": "2026-08-28 18:00:00",
          "temperature_c": -13.67,
          "telemetry_to_units__unit_id": "RU-SFO-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "San Francisco Market"
        },
        {
          "timestamp": "2026-08-28 18:05:00",
          "temperature_c": -13.42,
          "telemetry_to_units__unit_id": "RU-SFO-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "San Francisco Market"
        },
        {
          "timestamp": "2026-08-28 18:15:00",
          "temperature_c": -14.65,
          "telemetry_to_units__unit_id": "RU-DEN-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Denver Market"
        },
        {
          "timestamp": "2026-08-28 18:20:00",
          "temperature_c": -14.42,
          "telemetry_to_units__unit_id": "RU-DEN-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Denver Market"
        },
        {
          "timestamp": "2026-08-28 18:25:00",
          "temperature_c": -14.58,
          "telemetry_to_units__unit_id": "RU-DEN-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Denver Market"
        },
        {
          "timestamp": "2026-08-28 18:30:00",
          "temperature_c": -14.73,
          "telemetry_to_units__unit_id": "RU-DEN-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Denver Market"
        },
        {
          "timestamp": "2026-08-28 18:35:00",
          "temperature_c": -14.39,
          "telemetry_to_units__unit_id": "RU-DEN-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Denver Market"
        },
        {
          "timestamp": "2026-08-28 18:40:00",
          "temperature_c": -14.51,
          "telemetry_to_units__unit_id": "RU-DEN-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Denver Market"
        },
        {
          "timestamp": "2026-08-28 18:45:00",
          "temperature_c": -14.61,
          "telemetry_to_units__unit_id": "RU-DEN-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Denver Market"
        },
        {
          "timestamp": "2026-08-28 18:50:00",
          "temperature_c": -14.62,
          "telemetry_to_units__unit_id": "RU-DEN-01",
          "telemetry_to_units__maximum_safe_temp_c": -18,
          "telemetry_to_units__units_to_stores__name": "Denver Market"
        }
      ],
      "sql": "SELECT refrigeration_telemetry.timestamp AS timestamp, refrigeration_telemetry.temperature_c AS temperature_c, refrigeration_units.unit_id AS telemetry_to_units__unit_id, refrigeration_units.maximum_safe_temp_c AS telemetry_to_units__maximum_safe_temp_c, locations.name AS telemetry_to_units__units_to_stores__name FROM lakeshore_retail.lakeshore_refrigeration_telemetry AS refrigeration_telemetry LEFT JOIN lakeshore_retail.lakeshore_refrigeration_units AS refrigeration_units ON refrigeration_telemetry.unit_id = refrigeration_units.unit_id LEFT JOIN lakeshore_retail.lakeshore_locations AS locations ON refrigeration_units.store_id = locations.location_id WHERE refrigeration_telemetry.temperature_c > refrigeration_units.maximum_safe_temp_c LIMIT 100",
      "request": [
        "select",
        "--from",
        "RefrigerationReading",
        "--fields",
        "RefrigerationReading.observed_at,RefrigerationReading.temperature_c,RefrigerationReading.observed_on.id,RefrigerationReading.observed_on.maximum_safe_temp_c,RefrigerationReading.observed_on.operates_at.name",
        "--where",
        "RefrigerationReading.temperature_c > RefrigerationReading.observed_on.maximum_safe_temp_c",
        "--limit",
        "100"
      ]
    }
  }
};
