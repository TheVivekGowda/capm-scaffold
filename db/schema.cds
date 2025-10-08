using {
    cuid,
    managed
} from '@sap/cds/common';

namespace com.test.catalog;

entity Products : cuid, managed {
    name        : String(100) @mandatory;
    description : String(500);
    price       : Decimal(10, 2);
    stock       : Integer default 0;
    category    : Association to Categories;
    supplier    : Association to Suppliers;
    imageUrl    : String;
    weight      : Decimal(8, 2);
    dimensions  : String(50);
    color       : String(30);
    material    : String(50);
    warranty    : Integer; // months
    rating      : Decimal(2, 1);
    isActive    : Boolean default true;
}

entity Categories : cuid, managed {
    name        : String(100) @mandatory;
    description : String(500);
    icon        : String(50);
    color       : String(20);
    products    : Association to many Products
                      on products.category = $self;
}

entity Suppliers : cuid, managed {
    name        : String(100) @mandatory;
    contactName : String(100);
    email       : String(100);
    phone       : String(20);
    address     : String(200);
    city        : String(50);
    country     : String(50);
    website     : String(100);
    rating      : Decimal(2, 1);
    isActive    : Boolean default true;
    products    : Association to many Products
                      on products.supplier = $self;
}
