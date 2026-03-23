const express = require("express");
const router = express.Router();
const controller = require("../controllers");
const auth = require("../middlewares/auth");
const otherAuth = require("../middlewares/otherCustomerHandler");


// Middleware for body parsing
const parseUrl = express.urlencoded({ extended: false });
const parseJson = express.json({ extended: false });


// import admin from '../middlewares/admin';
const authController = controller.authController;
const getAlluserController = controller.getAlluserController;
const serviceItemController = controller.serviceItemController;
const packageController = controller.packageController;
const CarController = controller.CarController;
const localitiesController = controller.localitiesController;
const customerController = controller.customerController;
const userController = controller.userController;
const orderController = controller.orderController;
const searchController = controller.searchController;
const notificationController = controller.notificationController;
const scheduleController = controller.scheduleController;
const cartsController = controller.cartsController;
const FeedbackController = controller.FeedbackController;
const dashboardController = controller.dashboardController;
const invoiceController = controller.invoiceController;
const otherCustomerController = controller.otherCustomerController
const uploadFile = require("../middlewares/upload-video-image");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.put("/save-token", authController.fcmTokenSave);
router.get("/me", auth, authController.me);
router.post("/refresh", authController.refresh);
router.post("/logout", auth, authController.logout);

router.put("/forget-password", authController.forgetPassword);
router.put("/reset-password", authController.resetPassword);

router.post("/add-item", serviceItemController.addItem);
router.get("/all-item", serviceItemController.getAllItems);
router.get("/all-item/:id", serviceItemController.getItem);
router.put("/all-item/:id", serviceItemController.updateItem);
router.delete("/all-item/:id", serviceItemController.deleteItem);

router.post("/add_category", serviceItemController.addCategory);
router.get("/getcategorybyid/:id", serviceItemController.getCategoryById);
router.get("/getcategorybyname/:name", serviceItemController.getCategoryByName);
router.post("/update-category/:id", serviceItemController.updateCategory);
router.delete("/delete_category/:id", serviceItemController.deleteCategory);
router.get("/all-category", serviceItemController.getAllCategory);  // for admin
router.get("/all-adhoc-category", serviceItemController.getAllAdhocCategory);    // for both
router.get("/all-product-category", serviceItemController.getAllProductCategory);  // for both

router.post("/add_company", serviceItemController.addCompany);
router.get("/all-company", serviceItemController.getAllCompany); // for admin
router.get("/all-adhoc-company", serviceItemController.getAllAdhocCompany);
router.get("/getcompanybyid/:id", serviceItemController.getCompanyById);
router.get("/getcompanybyname/:name", serviceItemController.getCompanyByName);
router.put("/update_company/:id", serviceItemController.updateCompany);
router.delete("/delete_company/:id", serviceItemController.deleteCompany);

router.post("/add-adhoc", serviceItemController.addNewItemAdhoc);
router.get("/all-adhoc", serviceItemController.getAllItemAdhoc);
router.get("/get-all-adhoc", serviceItemController.getAllAdhoc); //for admin
router.post("/update-adhoc/:id", serviceItemController.updateServiceItemAdhoc);
router.get("/getitembycategoryid/:id", serviceItemController.getItemByCategoryId);

router.post("/req-add-on", serviceItemController.reqAddOnNewItem);
router.post("/update_payment_status_addon", serviceItemController.updatePaymentStatusReqAddon);
router.get("/req-all-addon", serviceItemController.getAllReqAddon);
router.get("/req-addon-details", serviceItemController.getAllReqAddonDetails);
router.delete("/delete_req_addon/:id", serviceItemController.deleteReqAddon);
router.get("/getreqaddonbyuser/:id", serviceItemController.getReqAddonByUser);

router.get("/all-products", serviceItemController.getAllProductsItems);
router.post("/add-products", serviceItemController.addNewProduct);
router.get("/get-product/:id", serviceItemController.getProductsItemById);
router.post("/update-products/:id", serviceItemController.updateProductItem);
router.get("/allproducts", serviceItemController.getAllProduct);
router.get("/testProduct", serviceItemController.testProduct);
// router.delete("/delete-products/:id", serviceItemController.deleteProductFromItem);

// router.get("/get-suggestion-product/:id", serviceItemController.getSuggestionProduct);

router.post("/add-package", packageController.addPackage);
router.get("/all-packages", packageController.getAllPackages);
router.get("/all-active-packages", packageController.getAllActivePackages);
router.get("/all-packages/:id", packageController.getOnePackage);
router.put("/all-packages/:id", packageController.updateOnePackage);
router.delete("/all-packages/:id", packageController.deleteOnePackage);
router.get("/getsupport", serviceItemController.getAllSupport);
router.post("/add-Subscrpition-Plan",packageController.addSubscrpitionPlan);
router.post("/get-daily-Car-Clean",packageController.getdailyCarClean);

router.post("/add-locality", localitiesController.addLocality);
router.get("/all-localities", localitiesController.getAllLocalities);
router.get("/all-localities/:id", localitiesController.getOneLocality);
router.put("/all-localities/:id", localitiesController.updateOneLocality);
router.delete("/all-localities/:id", localitiesController.deleteLocality);
router.get("/search-locality", localitiesController.searchLocality);
router.get("/search-locality-hub",localitiesController.searchLocalityHub);
router.get("/all-b2c-localities", localitiesController.getAllB2CLocalities);
router.post("/add-customer", customerController.addNewCustomer);
router.post("/addCustomer", customerController.newAddCustomer);
router.post("/signup-customer", customerController.signUp);
router.post("/signin-customer", customerController.signIn);
router.post("/verifyotp", customerController.verifyOtp);
router.get("/all-customer", customerController.getAllCustomers);
router.get("/customer-cars/:id", customerController.getOneCustomerCars);
router.get("/customer-address/:id", customerController.getOneCustomerAddress);
router.put("/update-customer/:id", customerController.updateCustomerDetails);
router.post("/edit-customer-address", customerController.editCustomerAddress);
router.get("/customer-details/:id", customerController.getOneCustomerDetails);
router.get("/search-customer/:name", customerController.searchCustomer);
// router.get("/search-customer-name/:name", customerController.searchCustomerByName);
router.get("/search-customer-contact/:contact", customerController.searchCustomerByContact);
// router.get("/search-customer-both/:both", customerController.searchCustomerByNameAndContact);
router.get("/search-cleaner/:name", customerController.searchCleaner);
// router.get("/search-cleaner-name/:name", customerController.searchCleanerByName);
// router.get("/search-cleaner-contact/:contact", customerController.searchCleanerByContact);
// router.get("/search-cleaner-both/:both", customerController.searchCleanerByNameAndContact);
router.get("/customer-details", customerController.getAllCustomerDetails);
router.delete("/customer-delete/:id", customerController.deleteCustomer);
router.delete("/user-customer-delete/:id",customerController.deleteUserAndCustomer);
router.post("/add-customer-address", customerController.addCustomerAddress);
router.post("/add-customer-car", customerController.addCustomerCar);
router.post("/edit-customer-car", customerController.editCustomerCar);
router.get("/customer-cars-details/:id", customerController.getCustomerCarsDetails);
router.get("/search-car-model", customerController.searchCarModel);
router.get("/cars-details", customerController.getAllCarsDetails);
router.post("/add-Ops-App-Version",customerController.addOpsAppVersion);
router.get("/get-Ops-App-Version",customerController.getOpsAppVersion);
// router.get("/testapi", customerController.testApiCheck);

router.post("/add-order", orderController.createOrder);
router.get("/all-orders", orderController.getAllOrders);
// router.get("/all-order-item", orderController.getAllOrderItem);
router.get("/search-orders/:name", orderController.searchOrdersByCustomer);
router.post("/filter-orders-date", orderController.filterDateOrder);
router.get("/all-subscription", orderController.getAllSubscription);
router.get("/all-due-subscription", orderController.getAllDueSubscription);
router.post("/filter-due-subscription", orderController.filterDateDueSubscription);
router.get("/all-order/:id", orderController.getOneOrderDetails);
router.put("/update-order/:id", orderController.updateOrder);
router.delete("/delete-order/:id", orderController.deleteOrder);
router.get("/get-subscriptions", orderController.getSubscriptions);
router.get("/get-subscriptions-by-user/:id", orderController.getSubscriptionsByUser);
router.get("/getorderbyuser/:id", orderController.getOrdersByUser);
router.get("/getnotificationbyuser/:id", notificationController.getNotificationByUser);
// router.post("/addnotification", notificationController.AddNotification);
router.get("/ordertypesearch", searchController.orderType);
router.post("/app-order", [parseUrl, parseJson],  orderController.appOrder);
router.get("/paytmPaynowOrder/:id", orderController.paytmPaynowOrder);
router.post("/paymentModeOnline", orderController.orderOnlinePaytmTokenGenerate);
router.get("/all-New-Subscription", orderController.allNewSubscription);


//placeOrder
router.post("/place-order", orderController.placeOrder);
router.post("/adhoc-order", orderController.reqOrderAdhoc);
router.post("/update-payment-status", orderController.updatePaymentStatus);
router.post("/pyament-screenshot", orderController.UploadScreenshot);
//updatePaytmOrder
router.post("/update-paytm-order", orderController.updatePaytmOrder);

router.get("/getalluser", getAlluserController.getAllUsers);
router.get("/search-user/:name", getAlluserController.searchUsers);
router.get("/search-locality-by-id/:id", getAlluserController.searchLocalityInSub);
router.get("/search-locality-id-due-sub/:id", getAlluserController.searchLocalityInDueSub);
// router.get("/search-user-name/:name", getAlluserController.searchUserByName);
// router.get("/search-user-contact/:contact", getAlluserController.searchUserByContact);

router.get("/getAllCustomerSubscription", getAlluserController.getAllSubscriptions);
router.get("/getAllCloseSubscription", getAlluserController.getAllCloseSubscriptions);
router.get("/setCloseSubscription/:id", getAlluserController.setCloseSubscriptions);
router.get("/getAllDueSubscriptions", getAlluserController.getAllDueSubscriptions);
router.get("/get-all-new-due-subscriptions", getAlluserController.getNewAllDueSubscriptions);
router.get("/getAllResolvedSupport", getAlluserController.getAllResolvedSupport);
router.post("/filter-all-subscription", getAlluserController.filterDateSubscription);
router.post("/updateSubscription", getAlluserController.updateSubscription);
router.post("/add-user", userController.addNewUser);
router.post("/update-user", userController.updateUser);
router.get("/get-user-by-locality", userController.getUserByLocalityId);
router.get("/getuser/:id", getAlluserController.getone);
router.put("/getuser/:id", getAlluserController.update);
router.delete("/getuser/:id", getAlluserController.destroy);
router.get("/getallcleaners", getAlluserController.getAllCleaners);
router.post("/getcleanerdetails", getAlluserController.getCleanerDetails);


router.post("/getcleanerwithlocality", getAlluserController.getCleanerWithLocality); // For Supervisor By Nikhil
router.post("/add-attendance", getAlluserController.addAttendance); // For Supervisor By Nikhil
router.post("/daily-cleaning-check",getAlluserController.dailyCleaningCheck); // For Supervisor
router.post("/daily_cleaning-notification",getAlluserController.dailyCleaningNotification); // For Supervisor
router.get("/get-one-attendance/:id",getAlluserController.findOneAttendance); // For Supervisor for self
router.post("/getcleanerdailycheck",getAlluserController.getCleanerDailyCheck); // For Supervisor
router.get("/getCleanerWithAttendance/:id", getAlluserController.getCleanerWithAttendance); // For Supervisor
router.get("/get-today-attendance", getAlluserController.getTodayAttendance); // For Supervisor
router.get("/get-daily-with-id/:id",getAlluserController.getDailyCheckWithId); // For Supervisor
router.get("/support-daily-check/:id",getAlluserController.supportDailyCheck); // For Supervisor
router.get("/getallsupervisor",getAlluserController.getAllSupervisor);
router.get("/search-supervisor/:name",getAlluserController.searchSupervisor);
router.post("/cleaningTime",getAlluserController.cleaningTime); 
router.post("/addCleaningFromApp",getAlluserController.addCleaningFromApp);
router.post("/find-all-support-B2C",getAlluserController.supervisorSupport);
router.get("/get-one-order",getAlluserController.getOneOrder);
router.post("/add-B2C-Video-Image",uploadFile.single('file'), getAlluserController.addB2CVideoImage);
router.post("/b2c-All-Cleaner",getAlluserController.b2cAllCleaner);
router.get("/attendacne-For-B2C",getAlluserController.attendacneForB2C);
router.post("/get-Attendance-Between",getAlluserController.getAttendanceBetween);
router.post("/get-All-Report-B2C",getAlluserController.getAllReportB2C);
router.post("/count-Data-for-App",getAlluserController.countDataforApp);
router.post("/add-Car-Remark",getAlluserController.addCarRemark);



// B2B app api
router.get("/get-all-today-cleaner",getAlluserController.getAllTodayCleaner);
router.post("/assign-Today-Cleaner",getAlluserController.assignTodayCleaner);
router.post("/search-car-app",getAlluserController.searchCarB2B);
router.get("/get-One-Today-Cleaner/:cleaner_id",getAlluserController.getOneTodayCleaner);
router.post("/add-car-to-cleaner",getAlluserController.addCarToCleaner);
router.post("/add-Cleaning-For-B2B",getAlluserController.addCleaningForB2B);
router.post("/add-New-Car-B2B",getAlluserController.addNewCarB2B);
router.get("/search-client/:name",getAlluserController.searchClient);
router.post("/add-New-Cleaner-App",getAlluserController.addNewCleanerApp);
router.post("/search-cleaner-b2b",getAlluserController.searchCleanerApp);
router.post("/get-today-cleaner",getAlluserController.getTodayCleaner);
router.get("/get-Logo-Client/:name",getAlluserController.getLogoClient);
router.post("/unassign-Cleaner",getAlluserController.unassignCleaner);
router.post("/get-Today-Cleaner-Client",getAlluserController.getTodayCleanerClient);
router.get("/get-All-Verified-Cars",getAlluserController.getAllVerifiedCars);
router.get("/get-All-Unverifed-Car",getAlluserController.getAllUnverifedCar);
router.post("/add-Client-Verify",getAlluserController.addClientVerify);
router.post("/get-cordinate",getAlluserController.getCordinate);
router.post("/add-Supervisor-Attendance",getAlluserController.addSupervisorAttendance);
router.post("/add-Material",getAlluserController.addMaterial);
router.get("/get-All-Material",getAlluserController.getAllMaterial);
router.post("/add-Material-Request",getAlluserController.addMaterialRequest);
router.post("/all-Pending-Material",getAlluserController.allPendingMaterial);
router.put("/delvired-Material",getAlluserController.delviredMaterial);
router.post("/all-Pending-Material-Request",getAlluserController.allPendingMaterialRequest);
router.post("/search-Status",getAlluserController.searchStatus);
router.post("/add-Video-Image",uploadFile.single('file'), getAlluserController.addVideoImage);
router.post("/get-Clenaer-Cars-B2b",getAlluserController.getClenaerCarsB2b);
router.post("/count-Data-B2C",getAlluserController.countDataB2C);
router.post("/count-Data-B2B-Dashboard",getAlluserController.countDataB2BDashboard);
router.post("/filter-Date-B2b",getAlluserController.filterDateB2b);

// router.delete("/delete-daily",getAlluserController.deletedaily);  // For Supervisor
// router.get("/get-daily",getAlluserController.findDailyCleaning);  // For Supervisor
// router.get("/get-attendance",getAlluserController.findAttendance);  // For Supervisor
// router.delete("/delete-attendance/:id", getAlluserController.deleteAttendance);

// router.get("/search-Cleaners", customerController.searchCleaners);
//getLatestAppVersion

router.get("/get-all-version", customerController.getLatestAppVersion);
router.post("/add-version", customerController.addLatestAppVersion);

router.get("/mycars/:id", CarController.getMyCars);
router.get("/delete-customer-address/:id", customerController.deleteCustomerAddress);
router.get("/delete-customer-car/:id", customerController.deleteCustomerCar);
router.get("/allcars", CarController.getAllCars);
router.get("/all-car-models", CarController.getAllCarModels);
router.post("/add-car-model", CarController.addCarModel);
router.get("/allmodelbybrand/:id", CarController.allModelByBrand);
router.post("/update-car-model/:id", CarController.updateCarModel);
router.get("/car-types", CarController.getCarType);
router.get("/allcarbrand", CarController.getAllCarBrands);
router.post("/update-brand/:id", CarController.updateBrand);
router.delete("/delete-brand/:id", CarController.DeleteBrand);
router.post("/add-brand", CarController.addNewBrand);
router.post("/book_free_demo", customerController.BookFreeDemo);
router.post("/filter-free_demo-date", customerController.filterDateFreeDemo);
router.get("/search_freedemo/:name", customerController.searchFreeDemo);
router.post("/getalldemo", customerController.getAllDemo);
router.post("/feedback-by-user", FeedbackController.feedback);
router.post("/user-feedback", FeedbackController.userFeedbackAndRating);
//updateFreeDemo\
router.post("/edit-freedemo", customerController.updateFreeDemo);
router.get("/all-support", serviceItemController.getAllSupport);

router.get("/get-all-support", getAlluserController.getAllSupport);
router.post("/add-support", userController.addNewSupport);
router.post("/update-support", userController.updateSupport);
router.get("/get-support-by-customer", userController.getSupportByCustomer);
router.post("/filter-support-date", getAlluserController.filterDateSupport);
router.get("/get-Support-By-Id",userController.getSupportById);

router.post("/findallsupport",getAlluserController.findallsupport);

router.post("/add-product", cartsController.addProduct);
router.post("/update-product/:id", cartsController.UpdateProduct);
router.delete("/delete-product/:id", cartsController.DeleteProduct);
router.get("/getproductbyuser/:id", cartsController.getProductsByUser);
router.get("/get-suggestion-product/:id", cartsController.getSuggestionProduct);
//dashboard
router.get("/dashboard-stats", dashboardController.dashboardStats);
router.get("/dashboard-graph", dashboardController.dashboardGraphData);
// router.get("/dashboard-data-yearly", dashboardController.dashboardGraphDataYearly);
// router.get("/total-orders", dashboardController.totalOrders);
// router.get("/total-subscriptions", dashboardController.totalSubscriptions);
router.get("/pdf", dashboardController.pdfGenerator);
router.post("/renewSub", dashboardController.renewSubscription);
router.get("/cleaner", dashboardController.getAllCleaner);
router.get("/subexl", dashboardController.getSubscriptionExcel);
router.get("/subexl/:id", dashboardController.getSubscriptionExcel);
router.get("/dsubexl", dashboardController.getDueSubscriptionExcel);
router.get("/dsubexl/:id", dashboardController.getDueSubscriptionExcel);

router.get("/esubexl", dashboardController.getExpiredSubscription);

//Invoice
router.get("/invoice", invoiceController.invoiceGen);
router.get("/invoice-pdf/:id", invoiceController.invoiceTemp);
// router.get("/opt-images",serviceItemController.optimizeProductsImages);


// Client
router.get("/all-client",customerController.getAllClients);
router.post("/add-client",customerController.addNewClient);
router.get("/get-One-Client-Details",customerController.getOneClientDetails);
router.put("/update-Client-Details/:id",customerController.updateClientDetails);
router.get("/get-all-hub",customerController.getAllHub);
router.get("/get-Client-Car",customerController.getClientCar);

// router.get("/invoice-Temp/:id",invoiceController.invoiceTemp);

router.get("/change-address",customerController.changeCustomer);

//  Third party client api
router.post("/tokengenerate",otherCustomerController.tokengenerateClientCreate); //Not Given to client

router.post("/bbc-client/create-order-by-client", otherAuth , otherCustomerController.thirdPartyApi);
router.get("/bbc-client/all-carbrand-for-client", otherAuth , otherCustomerController.allCarBrands);
router.post("/bbc-client/all-model-for-client", otherAuth , otherCustomerController.getAllModelByBrand);
router.get("/bbc-client/all-localities-for-client", otherAuth , otherCustomerController.getClientLocality);




router.get("/get-date",getAlluserController.testingDates);
router.post("/get-assigned-url",getAlluserController.preAssignedUrl);


module.exports = router;
