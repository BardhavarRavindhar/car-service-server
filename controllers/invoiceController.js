//Import the library into your project
const fs = require('fs');
const config = require("../config");

const PDFDocument = require('pdfkit');
const models = require("../models");
var moment = require('moment');
const path = require('path');
const Orders = models.Orders;
const OrderItems = models.OrderItems;
const NotificationController = require("./notificationController");
const logger = require('../logger');

const invoiceController = {

    async invoiceGenerate(req, res, next) {
        try {

            
            let doc = new PDFDocument({ size: "A4", margin: 10 });

            var orderId = req.params.id;
            
            const order_items = await OrderItems.find({ 'order_id': orderId }).populate('order_id').populate('subscription_id');
            // console.log("paaa1",moment(order_items.subscription_id.date.slice(-1)[0].end_date).format('MMM Do YYYY'));

            // return res.json({status:true, message: "Order Found", data: order_items})
            if(order_items.length){
                // console.log("cus name: ", order_items.order_id.customer_id.name);
                let cust_name = order_items[0].order_id.customer_id.name;
                cust_name = cust_name[0].toUpperCase() + cust_name.slice(1);
                let cust_locality = order_items[0].order_id.customer_address.locality_name;
                cust_locality = cust_locality[0].toUpperCase() + cust_locality.slice(1);
                let cust_number = order_items[0].order_id.customer_id.contact;
                let payable_amount = order_items[0].order_id.payable_amount;
                let gst_value = order_items[0].order_id.gst_value;
                

                let invoice_number = Math.random().toString().substr(2, 6);
                const filename = new Date().toISOString().slice(0, 10) + "_" + invoice_number;
                const invoicePath = path.join('data', 'invoices', filename + '.pdf');
                doc.pipe(fs.createWriteStream(invoicePath));
                doc.image('Gigie-logo-horz.png', 32, 28, {
                    scale: 0.25,
                    align: 'left',
                    valign: "top"
                });
    
                doc.font('Helvetica').fontSize(11).text('GSTIN: 09AAICC4307P1Z9', 32, 69, {
                    scale: 0.15,
                    align: 'left',
                    valign: "top"
                });
                doc.font('Helvetica-Bold').fontSize(15).text('CARNEHLAO Pvt. Ltd.', 360, 28, {
                    scale: 0.15,
                    align: 'right',
                    valign: "top"
                });
                doc.font('Helvetica').fontSize(11).text('Sector 62, Noida 201301', 360, 45, {
                    scale: 0.15,
                    align: 'right',
                    valign: "top"
                });
                doc.font('Helvetica').fontSize(11).text('Phone no.: +91 7303467890 Email: info@carnehlao.com', 260, 60, {
                    scale: 0.15,
                    align: 'right',
                    valign: "top"
                });
                
                doc.path('M 12,80 L 588,80').lineWidth(2).stroke('green');
                doc.font('Helvetica-Bold').fillColor('green').fontSize(18).text('Tax Invoice', 55, 86, {
                    scale: 5,
                    align: 'center',
                    valign: "center"
                });
                doc.path('M 12,105 L 588,105').lineWidth(2).stroke("green");
                    // .fillAndStroke("red", "#900")
    
                doc.font('Helvetica-Bold').fillColor('black').fontSize(15).text('Bill to:-', 18, 120, {
                    scale: 5,
                    align: 'left',
                    valign: "center"
                });
                
                
                doc.font('Helvetica-Bold').fontSize(15).text(cust_name, 18, 140, {
                    scale: 4,
                    align: 'left',
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(15).text(cust_locality, 18, 160, {
                    scale: 4,
                    align: 'left',
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(15).text(cust_number, 18, 180, {
                    scale: 4,
                    align: 'left',
                    valign: "center"
                });
                let invoice_num = "Invoice No:" + invoice_number;
    
                doc.font('Helvetica-Bold').fontSize(15).text(invoice_num, 300, 140, {
                    scale: 3,
                    align: 'right',
                    valign: "center"
                });
                var start_date = new Date();
                start_date = moment(start_date).format("DD-MM-YYYY");
                var date = "Dated:" + start_date;
                doc.font('Helvetica-Bold').fontSize(15).text(date, 300, 160, {
                    scale: 3,
                    align: 'right',
                    valign: "center"
                });
                 

                doc.rect(15, 200, 565, 25).lineWidth(0).fillAndStroke("green", "#ffff").fill("white")
                doc.fontSize(15);
                doc.font('Helvetica-Bold').text("#", 30, 207, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica-Bold').text("Item_name", 70, 207, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica-Bold').text("HSN/SAC", 280, 207, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica-Bold').text("Quantity", 360, 207, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica-Bold').text("Price/Unit", 430, 207, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica-Bold').text("Amount", 510, 207, {
                    scale: 3,
                    valign: "center"
                });
                doc.fill("black").fontSize(15).font('Helvetica');

                // console.log(order_items[0].item_type);
                

                var x = x1 = 30; 
                var y = 230;
                let item_name, item_quantity, item_amount, item_unit_price, item_sub_total=0;
                for(var i=0; i<order_items.length; i++){

                    if(order_items[0].item_type === 'Product'){
                        item_unit_price = order_items[i].item_name.unit_price;
                    } else {
                        item_unit_price = order_items[0].order_id.unit_price;
                    }
                    item_name = order_items[i].item_name.name;
                    item_name = item_name[0].toUpperCase() + item_name.slice(1);
                    item_quantity = order_items[i].quantity;
                    item_sub_total = item_sub_total + (item_unit_price*item_quantity);

                    doc.fontSize(15).text((i+1), 30, y, {
                        scale: 3,
                        valign: "center"
                    });
                    if (item_name.length > 40)
                    item_name = item_name.slice(0, 37) + '...';
                    doc.text(item_name, 66, y, {
                        scale: 3,
                        width: 150,
                        valign: "center"
                    });

                    doc.text( "-" , 310, y, {
                        scale: 3,
                        valign: "center"
                    });
                    doc.text(item_quantity, 380, y, {
                        scale: 3,
                        valign: "center"
                    });
    
                    doc.font('IndianRupee.ttf').text("₹", 456, y, {
                        scale: 3,
                        valign: "center"
                    });
                    doc.font('Helvetica').text(item_unit_price, 468, y, {
                        scale: 3,
                        valign: "center"
                    });
    
                    doc.font('IndianRupee.ttf').text("₹", 516, y, {
                        scale: 3,
                        valign: "center"
                    });
    
                    doc.font('Helvetica').text(item_unit_price*item_quantity, 528, y, {
                        scale: 3,
                        valign: "center"
                    });

                    y += 20;
                }

                doc.path(`M 12, ${y} L 582, ${y}`).lineWidth(1).fillAndStroke("black", "grey").fill("black");
                y+=10;

                doc.font('Helvetica-Bold').fontSize(15).text("Sub-Total",70, y,{
                    scale: 3,
                    valign: "center"
                });
                // doc.fontSize(15).text(item_quantity, 380, y, {
                //     scale: 3,
                //     valign: "center"
                // });
                doc.font('IndianRupee.ttf').fontSize(15).text("₹", 516, y, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(15).text(item_sub_total, 528, y, {
                    scale: 3,
                    valign: "center"
                });
                y+=20;

                // doc.path(`M 12, ${y} L 582, ${y}`).lineWidth(1).fillAndStroke("black", "grey").fill("black");
                // y+=10;

                doc.font('Helvetica-Bold').fontSize(15).text("Gst (18%)",70, y,{
                    scale: 3,
                    valign: "center"
                });
                // doc.fontSize(15).text(item_quantity, 380, y, {
                //     scale: 3,
                //     valign: "center"
                // });
                doc.font('IndianRupee.ttf').fontSize(15).text("₹", 516, y, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(15).text(gst_value, 528, y, {
                    scale: 3,
                    valign: "center"
                });
                y+=20;

                doc.path(`M 12, ${y} L 582, ${y}`).lineWidth(1).fillAndStroke("black", "grey").fill("black");
                y+=10;
                doc.font('Helvetica-Bold').fontSize(15).text("Total", 70, y, {
                    scale: 3,
                    valign: "center"
                });
                doc.fontSize(15).text(item_quantity, 380, y, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('IndianRupee.ttf').fontSize(15).text("₹", 516, y, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(15).text(payable_amount, 528, y, {
                    scale: 3,
                    valign: "center"
                });
                y+=20;

                doc.path(`M 12, ${y} L 582, ${y}`).lineWidth(1).fillAndStroke("black", "grey").fill("black");
                // doc.path(`M 12, ${y} L 582, ${y}`).lineWidth(1).fillAndStroke("grey");

                y+=15
                let y1 = y;
                doc.rect(12, y, 280, 25).lineWidth(0).fillAndStroke("green", "white").fill("white");
                y+=6
                doc.font('Helvetica-Bold').fontSize(15).text("Invoice Amount In Words:", 18, y, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });

                var a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
                var b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    
                function inWords(num) {
                    if ((num = num.toString()).length > 9) return 'overflow';
                    n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
                    if (!n) return; var str = '';
                    str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
                    str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
                    str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
                    str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
                    str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) + 'Rupees only ' : '';
                    return str;
                }
    
                let amt_Words = inWords(payable_amount);
                doc.fill("black");
                y+=25;
                doc.font('Helvetica').fontSize(11).text(amt_Words, 18, y, {
                    scale: 3,
                    width: 250,
                    align: "left",
                    valign: "center"
                });
                y+=15;
                if(order_items[0].subscription_id){
                    y+=20;
                    let start_date = order_items[0].subscription_id.date.slice(-1)[0].start_date;
                    start_date = moment(start_date).format('MMM Do YYYY');
                    let end_date = order_items[0].subscription_id.date.slice(-1)[0].end_date;
                    end_date = moment(end_date).format('MMM Do YYYY');

                    doc.rect(12, y, 280, 25).lineWidth(0).fillAndStroke("green", "black").fill("white");
                    y+=6;
                    doc.font('Helvetica-Bold').fontSize(15).text("Start date - End date", 18, y, {
                        scale: 3,
                        align: "left",
                        valign: "center"
                    });
                    doc.fill("black");
                    y+=25;
                    doc.font('Helvetica').fontSize(11).text(`${start_date} to ${end_date}`, 18, y, {
                        scale: 3,
                        align: "left",
                        valign: "center"
                    });
                    y+=20;
                }

                y+=10;
                doc.rect(12, y, 280, 25).lineWidth(0).fillAndStroke("green", "black").fill("white");
                y+=6;
                doc.font('Helvetica-Bold').fontSize(15).text("Terms And Conditions:", 18, y, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });
                doc.fill("black");
                y+=25;

                // let policyDataUrl;
                // let y2=y;
                if(order_items[0].terms_and_condition_url.length){
                    console.log('Inside if');
                    for(let i=0;i<order_items[0].terms_and_condition_url.length;i++){
                        let urls = order_items[0].terms_and_condition_url[i].url;
                        doc.font('Helvetica').fontSize(13).text(urls, 18, y, {
                            scale: 3,
                            align: "left",
                            valign: "center"
                        });
                        y+=15;
                    }
                }else{

                    doc.font('Helvetica').fontSize(11).fill('black').text('To Read Our Terms And Conditions', 18, y, {
                        scale: 0.25,
                        align: 'left',
                        valign: "bottom"
                    });
    
                    doc.font('Helvetica').fontSize(11).fill('black').text('Visit : ', 18, y+15, {
                        scale: 0.25,
                        align: 'left',
                        valign: "bottom"
                    });
    
                    doc.font('Helvetica').fontSize(11).fill('blue').text('https://gigie.in/terms-conditions/', 50, y+15, {
                        scale: 0.25,
                        align: 'left',
                        valign: "bottom"
                    }).link(25, 775, 160, 27, "https://gigie.in/terms-conditions/");

                }
                
                doc.rect(300, y1, 285, 25).lineWidth(0).fillAndStroke("green", "black").fill("white");
                y1+=6;
                doc.font('Helvetica-Bold').fontSize(15).text(" Amounts:", 300, y1, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });
                doc.fill("black");
                y1+=25;
                doc.font('Helvetica').fontSize(15).text("Sub Total", 310, y1, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });
                doc.font('IndianRupee.ttf').fontSize(14).text("₹", 538, y1, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(14).text(payable_amount, 548, y1, {
                    scale: 3,
                    valign: "center"
                });

                y1+=20;
                doc.path(`M 300, ${y1} L 583, ${y1}`).lineWidth(1).fillAndStroke("grey");

                y1+=6;
                doc.fill("black");
                doc.font('Helvetica-Bold').fontSize(15).text("Total", 310, y1, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });
                doc.font('IndianRupee.ttf').fontSize(14).text("₹", 538, y1, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(14).text(payable_amount, 548, y1, {
                    scale: 3,
                    valign: "center"
                });

                y1+=20;
                doc.fill("black");
                doc.font('Helvetica').fontSize(15).text("Received", 310, y1, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });
                doc.font('IndianRupee.ttf').fontSize(14).text("₹", 538, y1, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(14).text(payable_amount, 548, y1, {
                    scale: 3,
                    valign: "center"
                });

                // doc.path('M 300,420 L 583,420').lineWidth(1).fillAndStroke("grey");
                

                doc.font('Helvetica').fontSize(11).fill('black').text('For, CARNEHLAO Pvt. Ltd.', 300, 740, {
                    scale: 0.25,
                    align: 'right',
                    valign: "bottom"
                });

                doc.image('Sign.png', 485, 760, {
                    scale: 0.50,
                    align: 'right'
                });

                doc.end();
                
                const emailData=[];
                if(order_items[0].order_id.payment_status == 'Done'){
                    emailData['order_id']=orderId;
                    emailData['type'] = config.CREATE_ORDER;
                    emailData['title']="WELCOME ON BOARD";
                    emailData['message']='Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
                    emailData['order_amount'] = order_items[0].unit_price;
                    emailData['order_type'] = order_items[0].item_name.name;
                    emailData['payment_status'] = order_items[0].order_id.payment_status;
                    emailData['customerName']=order_items[0].order_id.customer_id.name;
                    emailData['customerContact']=order_items[0].order_id.customer_id.contact;
                    emailData['customerEmail']=order_items[0].order_id.customer_id.email;
                    emailData['gst_value']= order_items[0].order_id.gst_value;
                    emailData['gst_percentage']=order_items[0].order_id.gst_percentage;
                    emailData['filename']=filename;
                    emailData['filepath']=invoicePath;
                    NotificationController.sendMail(emailData);
                }
                else{
                    emailData['order_id']=orderId;
                    emailData['type'] = config.CREATE_ORDER;
                    emailData['title']="ORDER RECEIVED";
                    emailData['message']='Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
                    emailData['order_amount'] = order_items[0].unit_price;
                    emailData['order_type'] = order_items[0].item_name.name;
                    emailData['payment_status'] = order_items[0].order_id.payment_status;
                    emailData['customerName']=order_items[0].order_id.customer_id.name;
                    emailData['customerContact']=order_items[0].order_id.customer_id.contact;
                    emailData['customerEmail']=order_items[0].order_id.customer_id.email;
                    emailData['gst_value']= order_items[0].order_id.gst_value;
                    emailData['gst_percentage']=order_items[0].order_id.gst_percentage;
                    emailData['filename']=filename;
                    emailData['filepath']=invoicePath;
                    NotificationController.sendMail(emailData);
                }
                

                
                const updated_order = Orders.updateOne(
                    { "_id": orderId },
                    {
                        $set: { "invoice_number": invoice_number, "invoice_status": "Sent", "invoice_path": invoicePath }
                    }
                );
    
                const orderDetails = await updated_order.exec();

                return res.json({ status: true, message: "Renewed & Invoiced!", "data": { orderDetails } });
     
                // return res.json({status:true, message: "Order Found"})
            }else{
                return res.json({status:true, message: "No Order Found"})
            }
        }
 
        catch (err) {
            console.log(err)
            return res.json({status:false, message: "Failed ", data: err})
        }
    },

    async invoiceTemp(req,res,next){
        try {
            var orderId = req.params.id;

            let doc = new PDFDocument({ size: "A4", margin: 10 });
            // logger.info(`invoiceTemp before orderItem find ${orderId}`);
            const order_items = await OrderItems.find({ 'order_id': orderId }).populate('order_id').populate('subscription_id');
             if(order_items.length){
                // logger.info(`invoiceTemp before orderItem found ${order_items.length} and  ${orderId}`);
                let cust_name = order_items[0].order_id.customer_id.name;
                cust_name = cust_name[0].toUpperCase() + cust_name.slice(1);
                let cust_locality = order_items[0].order_id.customer_address.locality_name;
                cust_locality = cust_locality[0].toUpperCase() + cust_locality.slice(1);
                let cust_number = order_items[0].order_id.customer_id.contact;
                let payable_amount = order_items[0].order_id.payable_amount;
                let gst_value = order_items[0].order_id.gst_value;
                // logger.info(`invoiceTemp after gst_value ${orderId}`);

                
                let invoice_number = Math.random().toString().substr(2, 6);
                const filename = new Date().toISOString().slice(0, 10) + "_" + invoice_number ;
                const invoicePath = path.join('data', 'invoices', filename + '.pdf');

                doc.pipe(fs.createWriteStream(invoicePath));
                doc.rect(0, 0, 595, 130).lineWidth(0).fillAndStroke("#E6E6E6").fill("black");
                doc.image('gigie_logo.png', 32, 28, {
                    scale: 0.25,
                    align: 'left',
                    valign: "top",
                    height: 40
                });

                doc.font('Helvetica-Bold').fontSize(11).text('CARNEHLAO Pvt. Ltd.', 360, 28, {
                    scale: 0.15,
                    align: 'right',
                    valign: "top"
                });
                doc.font('Helvetica').fontSize(9).text('Sector 62, Noida 201301', 360, 45, {
                    scale: 0.15,
                    align: 'right',
                    valign: "top"
                });
                doc.font('Helvetica').fontSize(9).text('Phone no.: +91 7303467890 Email: info@carnehlao.com', 260, 58, {
                    scale: 0.15,
                    align: 'right',
                    valign: "top"
                });

                doc.font('Helvetica-Bold').fontSize(9).text('GSTIN: 09AAICC4307P1Z9', 360, 80, {
                    scale: 0.15,
                    align: 'right',
                    valign: "top"
                });

                doc.rect(0, 100, 250, 30).lineWidth(0).fillAndStroke("#2D4AEB").fill("white")
                doc.fontSize(15);
                doc.moveTo(250, 100).lineTo(265, 115).lineTo(250, 130).fillAndStroke("#2D4AEB").fill("white");
                doc.font('Helvetica-Bold').text("Tax Invoice", 90, 110, {
                    scale: 3,
                    valign: "center"
                });
                doc.fill("black").fontSize(15).font('Helvetica');

                doc.font('Helvetica-Bold').fillColor('black').fontSize(15).text('Bill to:', 40, 155, {
                    scale: 5,
                    align: 'left',
                    valign: "center"
                });

                doc.font('Helvetica').fontSize(15).text(cust_name, 100, 155, {
                    scale: 4,
                    align: 'left',
                    valign: "center"
                });

                doc.font('Helvetica').fontSize(13).text(cust_locality, 100, 170, {
                    scale: 4,
                    align: 'left',
                    valign: "center"
                });

                doc.font('Helvetica').fontSize(13).text(cust_number, 100, 185, {
                    scale: 4,
                    align: 'left',
                    valign: "center"
                });

                let invoice_num = "Invoice No.  " + invoice_number;

                doc.font('Helvetica').fontSize(15).text(invoice_num, 420, 155, {
                    scale: 3,
                    valign: "center"
                });

                var start_date = new Date();
                start_date = moment(start_date).format("DD-MM-YYYY");
                var date = "Dated: " + start_date;

                doc.font('Helvetica').fontSize(15).text(date, 420, 175, {
                    scale: 3,
                    valign: "center"
                });

                doc.rect(200, 230, 355, 30).lineWidth(0).fillAndStroke("#E6E6E6").fill("black")
                doc.rect(40, 230, 230, 30).lineWidth(0).fillAndStroke("#2D4AEB").fill("black")
                doc.moveTo(270, 230).lineTo(285, 245).lineTo(270, 260).fillAndStroke("#2D4AEB").fill("black");

                doc.fontSize(13);
                doc.fill("white");
                doc.font('Helvetica-Bold').text("#", 50, 242, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica-Bold').text("Item_name", 90, 242, {
                    scale: 3,
                    valign: "center"
                });
                doc.fill("black");
                doc.font('Helvetica-Bold').text("HSN/SAC", 300, 242, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica-Bold').text("Quantity", 370, 242, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica-Bold').text("Price/Unit", 430, 242, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica-Bold').text("Amount", 500, 242, {
                    scale: 3,
                    valign: "center"
                });
                doc.fill("black").fontSize(13).font('Helvetica');

                var x = x1 = 50;
                var y = 270;

                // logger.info(`invoiceTemp before for loop orderItems  ${orderId}`);
                let item_name, item_quantity, item_amount, item_unit_price, item_sub_total=0;
                for(var i=0; i<order_items.length; i++){

                    if(order_items[0].item_type === 'Product'){
                        item_unit_price = order_items[i].item_name.unit_price;
                    } else {
                        item_unit_price = order_items[0].order_id.unit_price ? order_items[0].order_id.unit_price : order_items[0].unit_price;
                    }
                    if(item_unit_price === payable_amount){
                        item_unit_price = item_unit_price - gst_value;
                    }
                    item_name = order_items[i].item_name.name;
                    item_name = item_name[0].toUpperCase() + item_name.slice(1);
                    item_quantity = order_items[i].quantity;
                    item_sub_total = item_sub_total + (item_unit_price*item_quantity);


                    if(!item_unit_price && !gst_value && !item_sub_total){
                        gst_value = (payable_amount / (1 + 0.18) * 0.18).toFixed(0);
                        item_unit_price = payable_amount-gst_value;
                        item_sub_total = item_unit_price;

                    }

                    doc.rect(40, y-9, 30, 30).lineWidth(0).fillAndStroke("#E6E6E6").fill("black")

                    doc.fontSize(13).text((i+1), 50, y, {
                        scale: 3,
                        valign: "center"
                    });
                    if (item_name.length > 40)
                    item_name = item_name.slice(0, 37) + '...';
                    doc.text(item_name, 90, y, {
                        scale: 3,
                        width: 150,
                        valign: "center"
                    });

                    doc.rect(300, y-10, 60, 30).lineWidth(0).fillAndStroke("#E6E6E6").fill("black")


                    doc.text( "-" , 325, y, {
                        scale: 3,
                        valign: "center"
                    });

                    doc.text(item_quantity, 390, y, {
                        scale: 3,
                        valign: "center"
                    });

                    doc.rect(430, y-10, 60, 30).lineWidth(0).fillAndStroke("#E6E6E6").fill("black")

                    
                    doc.font('IndianRupee.ttf').text("₹", 440, y, {
                        scale: 3,
                        valign: "center"
                    });
                    doc.font('Helvetica').text(item_unit_price, 452, y, {
                        scale: 3,
                        valign: "center"
                    });
                    doc.font('IndianRupee.ttf').text("₹", 504, y, {
                        scale: 3,
                        valign: "center"
                    });

                    doc.font('Helvetica').text(item_unit_price*item_quantity, 515, y, {
                        scale: 3,
                        valign: "center"
                    });

                    y += 20;
                }

                // logger.info(`invoiceTemp after loop orderItem find ${orderId}`);
                doc.path(`M 40, ${y} L 555, ${y}`).lineWidth(1).fillAndStroke("black", "grey").fill("black");
                y+=10;

                doc.rect(40, y-9, 30, 48).lineWidth(0).fillAndStroke("#E6E6E6").fill("black")


                doc.font('Helvetica-Bold').fontSize(13).text("Sub-Total",90, y,{
                    scale: 3,
                    valign: "center"
                });

                doc.rect(300, y-9, 60, 48).lineWidth(0).fillAndStroke("#E6E6E6").fill("black")

                doc.rect(430, y-9, 60, 48).lineWidth(0).fillAndStroke("#E6E6E6").fill("black")


                doc.font('IndianRupee.ttf').fontSize(13).text("₹", 504, y, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(13).text(item_sub_total, 515, y, {
                    scale: 3,
                    valign: "center"
                });
                y+=20;

                doc.font('Helvetica-Bold').fontSize(13).text("Gst (18%)",90, y,{
                    scale: 3,
                    valign: "center"
                });

                doc.font('IndianRupee.ttf').fontSize(13).text("₹", 504, y, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(13).text(gst_value, 515, y, {
                    scale: 3,
                    valign: "center"
                });
                y+=20;

                doc.path(`M 40, ${y} L 555, ${y}`).lineWidth(1).fillAndStroke("black", "grey").fill("black");
                
                y+=10;
                
                doc.rect(40, y-9, 30, 29).lineWidth(0).fillAndStroke("#E6E6E6").fill("black")

                doc.font('Helvetica-Bold').fontSize(13).text("Total", 90, y, {
                    scale: 3,
                    valign: "center"
                });

                
                doc.rect(300, y-9, 60, 29).lineWidth(0).fillAndStroke("#E6E6E6").fill("black")

                doc.rect(430, y-9, 60, 29).lineWidth(0).fillAndStroke("#E6E6E6").fill("black")


                doc.fontSize(15).text(item_quantity, 390, y, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('IndianRupee.ttf').fontSize(15).text("₹", 504, y, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(15).text(payable_amount, 515, y, {
                    scale: 3,
                    valign: "center"
                });

                y+=20;

                doc.path(`M 40, ${y} L 555, ${y}`).lineWidth(1).fillAndStroke("black", "grey").fill("black");
                
                y+=20
                let y1 = y;

                doc.font('Helvetica-Bold').fontSize(13).text("Invoice Amount In Words:", 40, y, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });

                var a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
                var b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    
                function inWords(num) {
                    if ((num = num.toString()).length > 9) return 'overflow';
                    n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
                    if (!n) return; var str = '';
                    str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
                    str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
                    str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
                    str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
                    str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) + 'Rupees only ' : '';
                    return str;
                }

                let amt_Words = inWords(payable_amount);
                doc.fill("black");

                y+=20;
                doc.font('Helvetica').fontSize(11).text(amt_Words, 40, y, {
                    scale: 3,
                    width: 250,
                    align: "left",
                    valign: "center"
                });
                y+=15;

                // logger.info(`invoiceTemp before orderItem find ${orderId} before if `);
                if(order_items[0].subscription_id){
                    logger.info(`invoiceTemp before orderItem find ${orderId} & inside if`);
                    y+=20;
                    let start_date = order_items[0].subscription_id.date.slice(-1)[0].start_date;
                    start_date = moment(start_date).format('MMM Do YYYY');
                    let end_date = order_items[0].subscription_id.date.slice(-1)[0].end_date;
                    end_date = moment(end_date).format('MMM Do YYYY');

                    doc.font('Helvetica-Bold').fontSize(13).text("Start date - End date", 40, y, {
                        scale: 3,
                        align: "left",
                        valign: "center"
                    });
                    doc.fill("black");
                    y+=25;
                    doc.font('Helvetica').fontSize(11).text(`${start_date} to ${end_date}`, 40, y, {
                        scale: 3,
                        align: "left",
                        valign: "center"
                    });
                    y+=20;
                }

                y+=20;

                doc.font('Helvetica-Bold').fontSize(13).text("Terms And Conditions:", 40, y, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });
                doc.fill("black");
                y+=20;
                // logger.info(`invoiceTemp before orderItem find ${orderId} & ${order_items[0].terms_and_condition_url.length}`);
                if(order_items[0].terms_and_condition_url.length){
                    // logger.info(`invoiceTemp before orderItem find ${orderId} & inside terms and condition`);
                    console.log('Inside if');
                    for(let i=0;i<order_items[0].terms_and_condition_url.length;i++){
                        let urls = order_items[0].terms_and_condition_url[i].url;
                        doc.font('Helvetica').fontSize(11).text(urls, 40, y, {
                            scale: 3,
                            align: "left",
                            valign: "center"
                        });
                        y+=15;
                    }
                }else{
                    // logger.info(`invoiceTemp before orderItem find ${orderId} &else terms and condition`);
                    console.log("else terms")
                    doc.font('Helvetica').fontSize(11).fill('black').text('To Read Our Terms And Conditions', 40, y, {
                        scale: 0.25,
                        align: 'left',
                        valign: "bottom"
                    });
    
                    doc.font('Helvetica').fontSize(11).fill('black').text('Visit : ', 40, y+15, {
                        scale: 0.25,
                        align: 'left',
                        valign: "bottom"
                    });

                    doc.font('Helvetica').fontSize(11).fill('blue').text('https://gigie.in/terms-conditions/', 70, y+15, {
                        scale: 0.25,
                        align: 'left',
                        valign: "bottom"
                    }).link(70, y, 60, 27, "https://gigie.in/terms-conditions/");

                }
                doc.fill("black");
                doc.font('Helvetica-Bold').fontSize(13).text(" Sub Total:", 370, y1, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });
                doc.fill("black");
                doc.font('IndianRupee.ttf').fontSize(13).text("₹", 504, y1, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(13).text(payable_amount, 515, y1, {
                    scale: 3,
                    valign: "center"
                });

                y1+=20;

                if(order_items[0].order_id.payment_status === 'Done'){
                    doc.font('Helvetica').fontSize(13).text("Received", 370, y1, {
                        scale: 3,
                        align: "left",
                        valign: "center"
                    });
                    doc.font('IndianRupee.ttf').fontSize(14).text("₹", 504, y1, {
                        scale: 3,
                        valign: "center"
                    });
                    doc.font('Helvetica').fontSize(14).text(payable_amount, 515, y1, {
                        scale: 3,
                        valign: "center"
                    });
    
                    y1+=40;
                } else if(order_items[0].order_id.payment_mode === 'cod') {
                    doc.font('Helvetica').fontSize(13).text("Payment Mode", 370, y1, {
                        scale: 3,
                        align: "left",
                        valign: "center"
                    });
                   
                    doc.font('Helvetica').fontSize(14).text("COD", 504, y1, {
                        scale: 3,
                        valign: "center"
                    });
    
                    y1+=40;

                } else {
                    doc.font('Helvetica').fontSize(13).text("Payment Status", 370, y1, {
                        scale: 3,
                        align: "left",
                        valign: "center"
                    });
                   
                    doc.font('Helvetica').fontSize(14).text("Pending", 504, y1, {
                        scale: 3,
                        valign: "center"
                    });
    
                    y1+=40;
                }

                

                doc.rect(350, y1-8, 200, 28).lineWidth(0).fillAndStroke("#2D4AEB").fill("white")
                doc.moveTo(550, y1-8).lineTo(565, y1+8).lineTo(550, y1+20).fillAndStroke("#2D4AEB").fill("black");

                doc.fill("white");

                doc.font('Helvetica-Bold').fontSize(15).text("Total", 370, y1, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });

                doc.font('IndianRupee.ttf').fontSize(14).text("₹", 504, y1, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(14).text(payable_amount, 515, y1, {
                    scale: 3,
                    valign: "center"
                });

                doc.font('Helvetica').fontSize(11).fill('black').text('For, CARNEHLAO Pvt. Ltd.', 400, 740, {
                    scale: 0.25,
                    valign: "bottom"
                });

                doc.image('Sign.png', 435, 760, {
                    scale: 0.50,
                    align: 'right'
                });
                doc.end();

                // logger.info(`invoiceTemp before orderItem find ${orderId} & document end jai hanumanjiii`);

                console.log(order_items,"order_item");

                const emailData=[];
                if(order_items[0].order_id.payment_status == 'Done'){
                    emailData['order_id']=orderId;
                    emailData['type'] = config.CREATE_ORDER;
                    emailData['title']="WELCOME ON BOARD";
                    emailData['message']='Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
                    emailData['order_amount'] = order_items[0].unit_price;
                    emailData['order_type'] = order_items[0].subscription_id.renewal_count > 0 ? "Renew Subscription" : order_items[0].item_name.name;
                    emailData['payment_status'] = order_items[0].order_id.payment_status;
                    emailData['customerName']=order_items[0].order_id.customer_id.name;
                    emailData['customerContact']=order_items[0].order_id.customer_id.contact;
                    emailData['customerEmail']=order_items[0].order_id.customer_id.email;
                    emailData['gst_value']= order_items[0].order_id.gst_value ? order_items[0].order_id.gst_value : gst_value ;
                    emailData['gst_percentage']=order_items[0].order_id.gst_percentage;
                    emailData['filename']=filename;
                    emailData['filepath']=invoicePath;
                    NotificationController.sendMail(emailData);
                }else{
                    emailData['order_id']=orderId;
                    emailData['type'] = config.CREATE_ORDER;
                    emailData['title']="ORDER RECEIVED";
                    emailData['message']='Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
                    emailData['order_amount'] = order_items[0].unit_price;
                    emailData['order_type'] = order_items[0]?.subscription_id?.renewal_count > 0 ? "Renew Subscription" : order_items[0].item_name.name;
                    emailData['payment_status'] = order_items[0].order_id.payment_status;
                    emailData['customerName']=order_items[0].order_id.customer_id.name;
                    emailData['customerContact']=order_items[0].order_id.customer_id.contact;
                    emailData['customerEmail']=order_items[0].order_id.customer_id.email;
                    emailData['gst_value']= order_items[0].order_id.gst_value ? order_items[0].order_id.gst_value : gst_value ;
                    emailData['gst_percentage']=order_items[0].order_id.gst_percentage;
                    emailData['filename']=filename;
                    emailData['filepath']=invoicePath;
                    NotificationController.sendMail(emailData);
                }


                // logger.info(`invoiceTemp before orderItem find ${orderId} & after mail sent before update orders jai ramjiii`);
                const updated_order = Orders.updateOne(
                    { "_id": orderId },
                    {
                        $set: { "invoice_number": invoice_number, "invoice_status": "Sent", "invoice_path": invoicePath }
                    }
                );
    
                const orderDetails = await updated_order.exec();

                // logger.info(`invoiceTemp  ${orderId} & before update orders jai hanumanjiii`);
                return res.json({ status: true, message: "Renewed & Invoiced!", "data": { orderDetails , order_items} });
     
             }else{
                // logger.info(`invoiceTemp before orderItem not found ${orderId}`);
                return res.json({status:true, message: "No Order Found"});
            }
        } catch (error) {
            // logger.info(`invoiceTemp inside catch ${orderId}`);
            console.log(error);
             return res.json({status:false, message: "Failed ", data: err});
        }
    },

    async invoiceGenerateTest(req, res, next) {
        try {
            var orderId = req.params.id;

            // const orders = await Orders.find({ '_id': order });
            console.log("ordId888 " + orderId);
            
            const order_items = await OrderItems.find({ 'order_id': orderId }).populate('order_id').populate('subscription_id');
            // console.log("paaa1",moment(order_items.subscription_id.date.slice(-1)[0].end_date).format('MMM Do YYYY'));

            if(order_items.order_id){
                // console.log("cus name: ", order_items.order_id.customer_id.name);
                let cust_name = order_items.order_id.customer_id.name;
                cust_name = cust_name[0].toUpperCase() + cust_name.slice(1);

                let cust_locality = order_items.order_id.customer_address.locality_name;
                cust_locality = cust_locality[0].toUpperCase() + cust_locality.slice(1);
                let cust_number = order_items.order_id.customer_id.contact;
                let item_name = order_items.item_name.name;
                item_name = item_name[0].toUpperCase() + item_name.slice(1);
                const item_quantity = order_items.quantity;
                const item_price = order_items.unit_price;
                const item_amount = order_items.unit_price;

                let invoice_number = Math.random().toString().substr(2, 6);
                const filename = new Date().toISOString().slice(0, 10) + "_" + invoice_number;
                const invoicePath = path.join('data', 'invoices', filename + '.pdf');
                doc.pipe(fs.createWriteStream(invoicePath));
                doc.image('Gigie-logo-horz.png', 32, 28, {
                    scale: 0.25,
                    align: 'left',
                    valign: "top"
                });
    
                doc.font('Helvetica-Bold').fontSize(15).text('CARNEHLAO Pvt. Ltd.', 360, 28, {
                    scale: 0.15,
                    align: 'right',
                    valign: "top"
                });
                doc.font('Helvetica').fontSize(11).text('Sector 62, Noida 201301', 360, 45, {
                    scale: 0.15,
                    align: 'right',
                    valign: "top"
                });
                doc.font('Helvetica').fontSize(11).text('Phone no.: +91 7303467890 Email: info@carnehlao.com', 260, 60, {
                    scale: 0.15,
                    align: 'right',
                    valign: "top"
                });
                
                doc.path('M 12,80 L 588,80').lineWidth(2).stroke('green');
                doc.font('Helvetica-Bold').fillColor('green').fontSize(18).text('Tax Invoice', 55, 86, {
                    scale: 5,
                    align: 'center',
                    valign: "center"
                });
                doc.path('M 12,105 L 588,105').lineWidth(2).stroke("green");
                    // .fillAndStroke("red", "#900")
    
                doc.font('Helvetica-Bold').fillColor('black').fontSize(15).text('Bill to:-', 18, 120, {
                    scale: 5,
                    align: 'left',
                    valign: "center"
                });
                
                
                doc.font('Helvetica-Bold').fontSize(15).text(cust_name, 18, 140, {
                    scale: 4,
                    align: 'left',
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(15).text(cust_locality, 18, 160, {
                    scale: 4,
                    align: 'left',
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(15).text(cust_number, 18, 180, {
                    scale: 4,
                    align: 'left',
                    valign: "center"
                });
                let invoice_num = "Invoice No:" + invoice_number;
    
                doc.font('Helvetica-Bold').fontSize(15).text(invoice_num, 300, 140, {
                    scale: 3,
                    align: 'right',
                    valign: "center"
                });
                var start_date = new Date();
                start_date = moment(start_date).format("DD-MM-YYYY");
                var date = "Dated:" + start_date;
                doc.font('Helvetica-Bold').fontSize(15).text(date, 300, 160, {
                    scale: 3,
                    align: 'right',
                    valign: "center"
                });
                 

                doc.rect(15, 200, 565, 25).lineWidth(0).fillAndStroke("green", "#ffff").fill("white")
                doc.fontSize(15);
                doc.font('Helvetica-Bold').text("#", 30, 207, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica-Bold').text("Item_name", 70, 207, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica-Bold').text("HSN/SAC", 280, 207, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica-Bold').text("Quantity", 360, 207, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica-Bold').text("Price/Unit", 430, 207, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica-Bold').text("Amount", 510, 207, {
                    scale: 3,
                    valign: "center"
                });
                doc.fill("black").fontSize(15).font('Helvetica');

                doc.fontSize(15).text(1, 30, 230, {
                    scale: 3,
                    valign: "center"
                });

                if (item_name.length > 40)
                    item_name = item_name.slice(0, 37) + '...';

                doc.text(item_name, 66, 230, {
                    scale: 3,
                    width: 150,
                    valign: "center"
                });
                doc.text( "-" , 310, 230, {
                    scale: 3,
                    valign: "center"
                });
                doc.text(item_quantity, 380, 230, {
                    scale: 3,
                    valign: "center"
                });

                doc.font('IndianRupee.ttf').text("₹", 456, 230, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').text(item_price, 468, 230, {
                    scale: 3,
                    valign: "center"
                });

                doc.font('IndianRupee.ttf').text("₹", 516, 230, {
                    scale: 3,
                    valign: "center"
                });

                doc.font('Helvetica').text(item_amount, 528, 230, {
                    scale: 3,
                    valign: "center"
                });
                
                // doc.lineWidth(1.1);
                // doc.moveTo(28, y).lineTo(555, y).stroke("red");
                doc.path('M 12,250 L 582,250').lineWidth(1).fillAndStroke("black", "grey").fill("black");

                doc.font('Helvetica-Bold').fontSize(15).text("Total", 70, 260, {
                    scale: 3,
                    valign: "center"
                });
                doc.fontSize(15).text(item_quantity, 380, 260, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('IndianRupee.ttf').fontSize(15).text("₹", 516, 260, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(15).text(item_amount, 528, 260, {
                    scale: 3,
                    valign: "center"
                });
    
                // doc.moveTo(28, y).lineTo(555, y).stroke("pink");
                doc.path('M 12,280 L 582,280').lineWidth(1).fillAndStroke("grey");
                
                doc.rect(12, 300, 280, 25).lineWidth(0).fillAndStroke("green", "black").fill("white");

                doc.font('Helvetica-Bold').fontSize(15).text("Invoice Amount In Words:", 18, 306, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });

                var a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
                var b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    
                function inWords(num) {
                    if ((num = num.toString()).length > 9) return 'overflow';
                    n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
                    if (!n) return; var str = '';
                    str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
                    str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
                    str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
                    str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
                    str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) + 'Rupees only ' : '';
                    return str;
                }
    
                let amt_Words = inWords(item_amount);
                doc.fill("black");
                doc.font('Helvetica').fontSize(11).text(amt_Words, 18, 336, {
                    scale: 3,
                    width: 250,
                    align: "left",
                    valign: "center"
                });
                doc.rect(300, 300, 285, 25).lineWidth(0).fillAndStroke("green", "black").fill("white");
                doc.font('Helvetica-Bold').fontSize(15).text(" Amounts:", 300, 307, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });
                doc.fill("black");
                doc.font('Helvetica').fontSize(15).text("Sub Total", 310, 336, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });
                doc.font('IndianRupee.ttf').fontSize(14).text("₹", 538, 336, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(14).text(item_amount, 548, 336, {
                    scale: 3,
                    valign: "center"
                });

                doc.path('M 300,360 L 583,360').lineWidth(1).fillAndStroke("grey");

                doc.fill("black");
                doc.font('Helvetica-Bold').fontSize(15).text("Total", 310, 368, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });
                doc.font('IndianRupee.ttf').fontSize(14).text("₹", 538, 368, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(14).text(item_amount, 548, 368, {
                    scale: 3,
                    valign: "center"
                });

                doc.fill("black");
                doc.font('Helvetica').fontSize(15).text("Received", 310, 390, {
                    scale: 3,
                    align: "left",
                    valign: "center"
                });
                doc.font('IndianRupee.ttf').fontSize(14).text("₹", 538, 390, {
                    scale: 3,
                    valign: "center"
                });
                doc.font('Helvetica').fontSize(14).text(item_amount, 548, 390, {
                    scale: 3,
                    valign: "center"
                });

                doc.path('M 300,420 L 583,420').lineWidth(1).fillAndStroke("grey");
                // doc.fill("black");
                // doc.font('Helvetica-Bold').fontSize(15).text("Balance", 310, 428, {
                //     scale: 3,
                //     align: "left",
                //     valign: "center"
                // });
                // doc.font('IndianRupee.ttf').fontSize(15).text("₹", 538, 428, {
                //     scale: 3,
                //     valign: "center"
                // });
                // doc.font('Helvetica').fontSize(15).text(item_amount, 548, 428, {
                //     scale: 3,
                //     valign: "center"
                // });
                // doc.path('M 300,450 L 583,450').lineWidth(1).fillAndStroke("grey");

                if(order_items.subscription_id){
                
                    let start_date = order_items.subscription_id.date.slice(-1)[0].start_date;
                    start_date = moment(start_date).format('MMM Do YYYY');
                    let end_date = order_items.subscription_id.date.slice(-1)[0].end_date;
                    end_date = moment(end_date).format('MMM Do YYYY');
                    doc.rect(12, 370, 280, 25).lineWidth(0).fillAndStroke("green", "black").fill("white");
                    doc.font('Helvetica-Bold').fontSize(15).text("Start date - End date", 18, 376, {
                        scale: 3,
                        align: "left",
                        valign: "center"
                    });
                    doc.fill("black");
                    doc.font('Helvetica').fontSize(11).text(`${start_date} to ${end_date}`, 18, 405, {
                        scale: 3,
                        align: "left",
                        valign: "center"
                    });

                    doc.rect(12, 430, 280, 25).lineWidth(0).fillAndStroke("green", "black").fill("white");
                    doc.font('Helvetica-Bold').fontSize(15).text("Terms And Conditions:", 18, 438 , {
                        scale: 3,
                        align: "left",
                        valign: "center"
                    });
                    doc.fill("black");
                    doc.font('Helvetica').fontSize(12).text('terms and condition links', 18, 460, {
                        scale: 3,
                        align: "left",
                        valign: "center"
                    });
    
                }else{
                    doc.rect(12, 370, 280, 25).lineWidth(0).fillAndStroke("green", "black").fill("white");
                    doc.font('Helvetica-Bold').fontSize(15).text("Terms And Conditions:", 18, 376, {
                        scale: 3,
                        align: "left",
                        valign: "center"
                    });
                    doc.fill("black");
                    doc.font('Helvetica').fontSize(15).text('terms and condition links', 18, 400, {
                        scale: 3,
                        align: "left",
                        valign: "center"
                    });
                }

                

                doc.font('Helvetica').fontSize(11).fill('black').text('For, CARNEHLAO Pvt. Ltd.', 300, 660, {
                    scale: 0.25,
                    align: 'right',
                    valign: "bottom"
                });

                doc.image('Sign.png', 485, 668, {
                    scale: 0.50,
                    align: 'right'
                });

                doc.end();
                
    
                // doc.font('Helvetica-Bold').fontSize(18).fill('blue').text('www.vyaparapp.in', 20, 788, {
                //     scale: 0.25,
                //     align: 'left',
                //     valign: "bottom"
                // });

                // doc.image('Gigie-logo-horz.png', 430, 780, {
                //     scale: 0.25,
                //     align: 'right',
                //     valign: "bottom"
                // });
                
            //* ======================================= new page =============================
                // doc.addPage();
            //* ======================================= new page =============================
                // let tnc = [
                //     "We are dedicated to providing quality service, customer satisfaction at a great value in multiple locations offering convenient hours.Our goal is to provide our customers with the friendliest, most convenient hand car wash experience possible.",
                //     "• The company will provide a monthly service of 24 days in a month which includes 4 exterior detailing along with 4 interior detailing in any of the day when exterior is cleaned. After completion of a month, if company fails to provide you monthly service of 24 days, the days on which your car was not cleaned will be adjusted in the next consecutivemonth.",
                //     "• Monthly Payment needs to be paid in advance.Failing incase will lead to withdraw the car cleaning service from  company side.",
                //     "• In case your payment process is failed due to any system issues, your money will be refunded to your specific bankaccount.",
                //     "• Company is not responsible for quality of work due to  bad weather condition i.e.rain, fog etc.",
                //     "• Due to having bad weather condition, if company washer fails to wash the car after reaching your place, that day  would be counted within your service days.",
                //     "• Incase company fails to take your interior on the specified day, company will make sure that they will follow up that interior in next 3 - 4 days.By the end of month company will make sure that you have received your 4interiors.",
                //     "• If you don’t receive your 4 interiors at the end of the month, you can report that to company so that your pending interiors get adjusted in the consecutive month of the service.",
                //     "• Company is bound to clean only the specific car for which you have taken the service, not any other car if your specified car is not present there. ",
                //     "• In case the car washer would not get the car(booked for service) present on scheduled time, the day will also be included within your booked service days.",
                //     "• Getting any other cleaning service by company, will cost you additional charges.",
                //     "• All the prices mentioned here are exclusive of taxes, taxes as Applicable.",
                //     "• You are requested to remove all sort of luggage and belongings before you hand over the car for a wash.If still there is anything left in the car on the time of washing, the company won’t take any responsibilities for any damage or loss of those things."
                // ];

                // doc.font('Helvetica').fontSize(13).fill("black");
                // doc.list(tnc, 80, 50, {
                //     // this is how automatic line wrapping will work if the width is specified
                //     width: 430,
                //     align: 'justify',
                //     listType: 'bullet',
                //     bulletRadius: 0.01, // use this value to almost hide the dots/bullets
                // });

                

                // doc.font('Helvetica').fontSize(11).fill('black').text('For, CARNEHLAO Pvt. Ltd.', 300, 660, {
                //     scale: 0.25,
                //     align: 'right',
                //     valign: "bottom"
                // });

                // doc.image('Sign.png', 485, 668, {
                //     scale: 0.50,
                //     align: 'right'
                // });


                // doc.image('Gigie-logo-horz.png', 430, 780, {
                //     scale: 0.25,
                //     align: 'right',
                //     valign: "bottom"
                // });
                
                
                // doc.end();
                
                
                const emailData=[];
                if(order_items.order_id.payment_status == 'Done'){
                    emailData['order_id']=orderId;
                    emailData['type'] = config.CREATE_ORDER;
                    emailData['title']="WELCOME ON BOARD";
                    emailData['message']='Adhoc service --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
                    emailData['order_amount'] = order_items.unit_price;
                    emailData['order_type'] = 'Adhoc';
                    emailData['payment_status'] = order_items.order_id.payment_status;
                    emailData['customerName']=order_items.order_id.customer_id.name;
                    emailData['customerContact']=order_items.order_id.customer_id.contact;
                    emailData['customerEmail']=order_items.order_id.customer_id.email;
                    emailData['filename']=filename;
                    emailData['filepath']=invoicePath;
                    // NotificationController.sendMail(emailData);
                }else{
                    emailData['order_id']=orderId;
                    emailData['type'] = config.CREATE_ORDER;
                    emailData['title']="ORDER RECEIVED";
                    emailData['message']='Adhoc service --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
                    emailData['order_amount'] = order_items.unit_price;
                    emailData['order_type'] = 'Adhoc';
                    emailData['payment_status'] = order_items.order_id.payment_status;
                    emailData['customerName']=order_items.order_id.customer_id.name;
                    emailData['customerContact']=order_items.order_id.customer_id.contact;
                    emailData['customerEmail']=order_items.order_id.customer_id.email;
                    emailData['filename']=filename;
                    emailData['filepath']=invoicePath;
                    // NotificationController.sendMail(emailData);
                }
                

                
                const updated_order = Orders.updateOne(
                    { "_id": orderId },
                    {
                        $set: { "invoice_number": invoice_number, "invoice_status": "Sent", "invoice_path": invoicePath }
                    }
                );
    
                const orderDetails = await updated_order.exec();

                return res.json({ status: true, message: "Renewed & Invoiced!", "data": { orderDetails } });
    
            }else{
                return res.json({status:true, message: "No Order Found"})
            }
        }
 
        catch (err) {
            console.log(err)
            return res.json({status:false, message: "Failed ", data: err})
        }
    },
    
    async invoiceGen(req, res, next, order) {
        try {
            // var order = req.body.order_id;
            
            const orders = await Orders.find({ '_id': order });
            console.log("ord " + orders[0]._id);
            const order_items = await OrderItems.find({ 'order_id': order });

            // console.log(order_items);
            // console.log(order_items[0].item_name.name);
            // console.log("inside");
            let invoice_number = Math.random().toString().substr(2, 6);
            const filename = new Date().toISOString().slice(0, 10) + "_" + invoice_number;
            const invoicePath = path.join('data', 'invoices', filename + '.pdf');
            doc.pipe(fs.createWriteStream(invoicePath));
            doc.image('Gigie-logo-horz.png', 32, 28, {
                scale: 0.25,
                align: 'left',
                valign: "top"
            });

            doc.font('Times-Bold').fontSize(15).text('Gigie', 120, 28, {
                scale: 5,
                align: 'right',
                valign: "top"
            });
            doc.font('Times-Roman').fontSize(11).text('SL05, Sector 49, Noida', 120, 43, {
                scale: 5,
                align: 'right',
                valign: "top"
            });
            doc.font('Times-Roman').fontSize(11).text('Phone no.: +91 7303467890 Email: info@carnehlao.com', 120, 53, {
                scale: 2,
                align: 'right',
                valign: "top"
            });
            doc.path('M 25,73 L 550,73')
                .stroke();
            doc.fontSize(15).text('Tax Invoice', 60, 76, {
                scale: 5,
                align: 'center',
                valign: "center"
            });
            doc.path('M 25,91 L 550,91')
                .stroke();

            doc.font('Times-Bold').fontSize(11).text('Bill to:-', 32, 98, {
                scale: 3,
                align: 'left',
                valign: "center"
            });
            let cust_name = orders[0].customer_id.name;
            let cust_number = orders[0].customer_id.contact;
            doc.font('Times-Bold').fontSize(9).text(cust_name, 32, 110, {
                scale: 3,
                align: 'left',
                valign: "center"
            });
            doc.font('Times-Roman').fontSize(9).text(cust_number, 32, 120, {
                scale: 3,
                align: 'left',
                valign: "center"
            });
            let invoice_num = "Invoice No:" + invoice_number;

            doc.font('Times-Bold').fontSize(11).text(invoice_num, 120, 98, {
                scale: 3,
                align: 'right',
                valign: "center"
            });
            var start_date = new Date();
            start_date = moment(start_date).format("DD-MM-YYYY");
            var date = "Dated:" + start_date;
            doc.font('Times-Roman').fontSize(11).text(date, 120, 120, {
                scale: 3,
                align: 'right',
                valign: "center"
            });
            // doc.path('M 25,130 L 550,130')
            //     .fillColor("green");
            doc.rect(25, 130, 525, 17).lineWidth(0)

                .fillAndStroke("green", "#ffff").fill("white")

            doc.font('Times-Roman').fontSize(9).text("#", 30, 135, {
                scale: 3,
                valign: "center"
            });
            doc.font('Times-Roman').fontSize(9).text("Item_name", 70, 135, {
                scale: 3,
                valign: "center"
            });
            doc.font('Times-Roman').fontSize(9).text("HSN/SAC", 280, 135, {
                scale: 3,
                valign: "center"
            });
            doc.font('Times-Roman').fontSize(9).text("Quantity", 360, 135, {
                scale: 3,
                valign: "center"
            });
            doc.font('Times-Roman').fontSize(9).text("Price/Unit", 430, 135, {
                scale: 3,
                valign: "center"
            });
            doc.font('Times-Roman').fontSize(9).text("Amount", 510, 135, {
                scale: 3,
                valign: "center"
            });
            doc.fill("black");
            // let nestedOrders =

            //     [
            //         { 'Item_name': "Glass cleaning", 'hsn': null, 'Quantity': 1, 'Price': 50.0 },
            //         { 'Item_name': "Damp cloth cleaning", 'hsn': null, 'Quantity': 2, 'Price': 10.5 },
            //         { 'Item_name': "Vacuum cleaning", 'hsn': null, 'Quantity': 3, 'Price': 40.0 },
            //         { 'Item_name': "Windscreen cleaning tab", 'hsn': null, 'Quantity': 1, 'Price': 50.0 },
            //         { 'Item_name': "Daily Doorstep Car Cleaning - Sedan ", 'hsn': 5, 'Quantity': 4, 'Price': 10.5 },
            //         { 'Item_name': "Tissue box", 'hsn': null, 'Quantity': 8, 'Price': 40.0 },
            //         { 'Item_name': "Dashboard and Body Polishing", 'hsn': null, 'Quantity': 1, 'Price': 50.0 },
            //         { 'Item_name': "Gel perfume", 'hsn': null, 'Quantity': 2, 'Price': 10.5 },
            //         { 'Item_name': "Tyre dressing and polishing Tyre dressing and polishing Tyre dressing and polishing Tyre dressing and polishing", 'hsn': null, 'Quantity': 3, 'Price': 40.0 }
            //     ]

            let nestedOrders = [
                { 'Item_name': order_items[0].item_name.name, 'hsn': null, 'Quantity': order_items[0].quantity, 'Price': order_items[0].unit_price }
            ]


            var x = x1 = 30; var y = 150; var sum = 0;
            for (var i = 0; i < nestedOrders.length; i++) {

                var amt = 0;
                amt = nestedOrders[i].Quantity * nestedOrders[i].Price;
                sum = sum + amt;
                doc.font('Times-Roman').fontSize(9).text((i + 1), x1, y, {
                    scale: 3,
                    valign: "center"
                });
                x1 += 40;
                let itm = nestedOrders[i].Item_name;
                if (itm.length > 40)
                    itm = itm.slice(0, 37) + '...';

                doc.font('Times-Roman').fontSize(9).text(itm, x1, y, {
                    scale: 3,
                    width: 150,
                    valign: "center"
                });
                x1 += 211;
                doc.font('Times-Roman').fontSize(9).text(nestedOrders[i].hsn, x1, y, {
                    scale: 3,
                    valign: "center"
                });
                x1 += 81;
                doc.font('Times-Roman').fontSize(9).text(nestedOrders[i].Quantity, x1, y, {
                    scale: 3,
                    valign: "center"
                });
                x1 += 71;
                doc.font('IndianRupee.ttf').fontSize(9).text("₹", x1, y, {
                    scale: 3,
                    valign: "center"
                });
                x1 += 7;
                doc.font('Times-Roman').fontSize(9).text(nestedOrders[i].Price, x1, y, {
                    scale: 3,
                    valign: "center"
                });
                x1 += 71;
                doc.font('IndianRupee.ttf').fontSize(9).text("₹", x1, y, {
                    scale: 3,
                    valign: "center"
                });
                x1 += 7;
                doc.font('Times-Roman').fontSize(9).text(amt, x1, y, {
                    scale: 3,
                    valign: "center"
                });
                x1 = x;
                y += 15;
            }
            doc.lineWidth(1.1);
            doc.moveTo(25, y)                               // set the current point
                .lineTo(550, y)
                .stroke("black");
            y = y + 3;
            doc.font('Times-Bold').fontSize(9).text("Total", 70, y, {
                scale: 3,
                valign: "center"
            });
            doc.font('IndianRupee.ttf').fontSize(9).text("₹", 511, y, {
                scale: 3,
                valign: "center"
            });
            doc.font('Times-Bold').fontSize(9).text(sum, 518, y, {
                scale: 3,
                valign: "center"
            });
            y += 10;

            doc.moveTo(25, y)                               // set the current point
                .lineTo(550, y)
                .stroke("black");
            y += 12;
            doc.rect(25, y, 290, 15).lineWidth(0)

                .fillAndStroke("green", "black").fill("white")
            doc.font('Times-Roman').fontSize(9).text("Invoice Amount In Words:", 30, y + 3.5, {
                scale: 3,
                valign: "center"
            });
            doc.rect(320, y, 230, 15).lineWidth(0)

                .fillAndStroke("green", "black").fill("white")
            doc.font('Times-Roman').fontSize(9).text("Amounts:", 330, y + 3.5, {
                scale: 3,
                align: "left",
                valign: "center"
            });
            y = y + 18;
            var a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
            var b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

            function inWords(num) {
                if ((num = num.toString()).length > 9) return 'overflow';
                n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
                if (!n) return; var str = '';
                str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
                str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
                str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
                str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
                str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) + 'Rupees only ' : '';
                return str;
            }

            let amt_Words = inWords(sum);
            doc.fill("black");
            doc.font('Times-Roman').fontSize(9).text(amt_Words, 30, y, {
                scale: 3,
                align: "left",
                valign: "center"
            });
            doc.font('Times-Bold').fontSize(9).text("Total", 330, y + 1, {
                scale: 3,
                valign: "center"
            });
            doc.font('IndianRupee.ttf').fontSize(9).text("₹", 511, y + 1, {
                scale: 3,
                valign: "center"
            });
            doc.font('Times-Bold').fontSize(9).text(sum, 518, y + 1, {
                scale: 3,
                valign: "center"
            });

            y = y + 10;
            doc.rect(25, y, 290, 15).lineWidth(0)

                .fillAndStroke("green", "black").fill("white")
            doc.font('Times-Roman').fontSize(9).text("Description:", 30, y + 3.5, {
                scale: 3,
                valign: "center"
            });

            doc.fill("black");
            y += 18;
            doc.font('Times-Roman').fontSize(9).text("28 Days Valid", 30, y, {
                scale: 3,
                align: "left",
                valign: "center"
            });


            doc.addPage();
            doc.rect(50, 15, 500, 15).lineWidth(0)

                .fillAndStroke("green", "black").fill("white")
            doc.font('Times-Roman').fontSize(9).text("Terms and Condition:", 250, 18, {
                scale: 3,
                valign: "center"
            });
            let tnc = [
                "We are dedicated to providing quality service, customer satisfaction at a great value in multiple locations offering convenient hours.Our goal is to provide our customers with the friendliest, most convenient hand car wash experience possible.",
                "• The company will provide a monthly service of 24 days in a month which includes 4 exterior detailing along with 4 interior detailing in any of the day when exterior is cleaned. After completion of a month, if company fails to provide you monthly service of 24 days, the days on which your car was not cleaned will be adjusted in the next consecutivemonth.",
                "• Monthly Payment needs to be paid in advance.Failing incase will lead to withdraw the car cleaning service from  company side.",
                "• In case your payment process is failed due to any system issues, your money will be refunded to your specific bankaccount.",
                "• Company is not responsible for quality of work due to  bad weather condition i.e.rain, fog etc.",
                "• Due to having bad weather condition, if company washer fails to wash the car after reaching your place, that day  would be counted within your service days.",
                "• Incase company fails to take your interior on the specified day, company will make sure that they will follow up that interior in next 3 - 4 days.By the end of month company will make sure that you have received your 4interiors.",
                "• If you don’t receive your 4 interiors at the end of the month, you can report that to company so that your pending interiors get adjusted in the consecutive month of the service.",
                "• Company is bound to clean only the specific car for which you have taken the service, not any other car if your specified car is not present there. ",
                "• In case the car washer would not get the car(booked for service) present on scheduled time, the day will also be included within your booked service days.",
                "• Getting any other cleaning service by company, will cost you additional charges.",
                "• All the prices mentioned here are exclusive of taxes, taxes as Applicable.",
                "• You are requested to remove all sort of luggage and belongings before you hand over the car for a wash.If still there is anything left in the car on the time of washing, the company won’t take any responsibilities for any damage or loss of those things."
            ];
            doc.fill("black");
            doc.list(tnc, 80, 50, {
                // this is how automatic line wrapping will work if the width is specified
                width: 430,
                align: 'justify',
                listType: 'bullet',
                bulletRadius: 0.01, // use this value to almost hide the dots/bullets
            });
            doc.font('Times-Roman').fontSize(18).text('For Gigie', 120, 500, {
                scale: 5,
                align: 'right',
                valign: "bottom"
            });
            doc.image('Sign.png', 460, 525, {
                scale: 0.50,
                align: 'right'
            });
            doc.end();

            const updated_order = Orders.updateOne(
                { "_id": order },
                {
                    $set: { "invoice_number": invoice_number, "invoice_status": "Sent", "invoice_path": invoicePath }
                }
            );

            const orderDetails = await updated_order.exec();


            res.json({ status: true, message: "Renewed & Invoiced!", "data": { orderDetails } });

        }


        // let nestedOrders = [
                //     { 'Item_name': order_items.item_name.name, 'hsn': null, 'Quantity': order_items.quantity, 'Price': order_items.unit_price }
                // ]
    
    
                // var x = x1 = 30; var y = 150; var sum = 0;
                // for (var i = 0; i < nestedOrders.length; i++) {
    
                    // var amt = 0;
                    // amt = nestedOrders[i].Quantity * nestedOrders[i].Price;
                    // sum = sum + amt;
                    // doc.font('Times-Roman').fontSize(9).text((i + 1), x1, y, {
                    //     scale: 3,
                    //     valign: "center"
                    // });
                    // x1 += 40;
                    // let itm = nestedOrders[i].Item_name;
                    // if (itm.length > 40)
                    //     itm = itm.slice(0, 37) + '...';
    
                    // doc.font('Times-Roman').fontSize(9).text(itm, x1, y, {
                    //     scale: 3,
                    //     width: 150,
                    //     valign: "center"
                    // });
                    // x1 += 211;
                    // doc.font('Times-Roman').fontSize(9).text(nestedOrders[i].hsn, x1, y, {
                    //     scale: 3,
                    //     valign: "center"
                    // });
                    // x1 += 81;
                    // doc.font('Times-Roman').fontSize(9).text(nestedOrders[i].Quantity, x1, y, {
                    //     scale: 3,
                    //     valign: "center"
                    // });
                    // x1 += 71;
                    // doc.font('IndianRupee.ttf').fontSize(9).text("₹", x1, y, {
                    //     scale: 3,
                    //     valign: "center"
                    // });
                    // x1 += 7;
                    // doc.font('Times-Roman').fontSize(9).text(nestedOrders[i].Price, x1, y, {
                    //     scale: 3,
                    //     valign: "center"
                    // });
                    // x1 += 71;
                    // doc.font('IndianRupee.ttf').fontSize(9).text("₹", x1, y, {
                    //     scale: 3,
                    //     valign: "center"
                    // });
                    // x1 += 7;
                    // doc.font('Times-Roman').fontSize(9).text(amt, x1, y, {
                    //     scale: 3,
                    //     valign: "center"
                    // });
                    // x1 = x;
                    // y += 15;
                // }
                
                
                // doc.font('Times-Bold').fontSize(9).text("Total", 330, y + 1, {
                //     scale: 3,
                //     valign: "center"
                // });
                // doc.font('IndianRupee.ttf').fontSize(9).text("₹", 511, y + 1, {
                //     scale: 3,
                //     valign: "center"
                // });
                // doc.font('Times-Bold').fontSize(9).text(sum, 518, y + 1, {
                //     scale: 3,
                //     valign: "center"
                // });
    
                // y = y + 10;
                // doc.rect(25, y, 290, 15).lineWidth(0)
    
                //     .fillAndStroke("green", "black").fill("white")
                // doc.font('Times-Roman').fontSize(9).text("Description:", 30, y + 3.5, {
                //     scale: 3,
                //     valign: "center"
                // });
    
                // doc.fill("black");
                // y += 18;
                // doc.font('Times-Roman').fontSize(9).text("28 Days Valid", 30, y, {
                //     scale: 3,
                //     align: "left",
                //     valign: "center"
                // });
    
    
                // doc.addPage();
                // doc.rect(50, 15, 500, 15).lineWidth(0)
    
                //     .fillAndStroke("green", "black").fill("white")
                // doc.font('Times-Roman').fontSize(9).text("Terms and Condition:", 250, 18, {
                //     scale: 3,
                //     valign: "center"
                // });
                
                
                // doc.font('Times-Roman').fontSize(18).text('For Gigie', 120, 500, {
                //     scale: 5,
                //     align: 'right',
                //     valign: "bottom"
                // });

        catch (err) {
            next(err);
        }
    },
}
module.exports = invoiceController;