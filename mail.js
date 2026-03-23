const nodemailer = require("nodemailer");

    var transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: 'b.ravindhar2006@gmail.com',
            pass: 'nhavzlwehqbloopm'
          }
    });
        
    var mailOptions = {
          from: 'b.ravindhar2006@gmail.com',
          to: 'premsing2006@gmail.com',
          subject: 'Greeting All',
          text: 'This mail for testing purpose!!!'
    };
        
    transporter.sendMail(mailOptions, function(error, info){
          if (error) {
            console.log(error);
          } else {
            console.log("message : ", mailOptions);
            console.log('Email sent: ' + info.response);
          }
    });


    // //////

    // # Public Key:
PUBLIC_VAPID_KEY = "BDJIVtAgep1qyTv2XfXApeXoiVrtd2XDfQqup5QmbyeAwwk-ozo90iKmzE-HFr6TigBv89l2A-zszaNTdvtoY_M"

// # Private Key:
PRIVATE_VAPID_KEY = "dmE6jjxyb4N6mC45CmJm-bgdYSszY4ekah2oRjZhETM"

const publicVapidKey = process.env.PUBLIC_VAPID_KEY;
const privateVapidKey = process.env.PRIVATE_VAPID_KEY;

webPush.setVapidDetails('mailto:testing672000@gmail.com', publicVapidKey, privateVapidKey);

app.post('/subscribe', (req, res) => {
    const subscription = req.body
    console.log(req.body);
    
    // res.status(201).json({});
    const payload = JSON.stringify({
      title: 'Push notifications with Service Workers',
    });
  
    webPush.sendNotification(subscription, payload)
      .catch(error => console.error(error));

    res.status(201).json({});
});


import {
  Button,
  Dialog,
  Divider,
  TextField,
  IconButton,
  CircularProgress,
  Input,
  InputLabel,
  Checkbox
} from "@material-ui/core";
import Autocomplete from '@material-ui/lab/Autocomplete';
// import useAutocomplete from '@material-ui/lab/useAutocomplete';
import React, { useState, useEffect } from "react";
import styles from "./styles.module.css";
import * as Yup from "yup";
import { Formik, Form } from "formik";
import CloseRoundedIcon from "@material-ui/icons/CloseRounded";
import SelectComp from "../../utils/Select/SelectComp";
import HighlightOffIcon from '@material-ui/icons/HighlightOff';
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { getItemById} from "../../../restfulservices/item.api";
import _ from "lodash";
import { addAdhoc, updateAdhoc } from "../../../restfulservices/adhoc.api";
import AdhocVariants from "./AdhocVariants";
import { AddCircle, NextWeekSharp } from "@material-ui/icons";
import { CarBrandBaseUrl } from "../../../config/keys";
import axios from "axios";

import CheckBoxOutlineBlankIcon from '@material-ui/icons/CheckBoxOutlineBlank';
import CheckBoxIcon from '@material-ui/icons/CheckBox';
import { getAllCategories, getAllCompanies } from "../../../restfulservices/package.api";
import AdhocPolicy from "./AdhocPolicy";
import AdhocItem from "./AdhocItem";



const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;

const ConfAdhoc = (props) => {

  const [pageLoading, setPageLoading] = useState(false);
  const [categoryData, setCategoryData] = useState([]);
  const [companyData, setCompanyData] = useState([]);
  const [serviceLists, setServiceLists] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [companyName, setCompanyName] = useState("");

  const [dynamicFields, setDynamicFields] = useState([{
    field_name:"",
    field_type: "",
    field_option:[],
    field_default: ""
  }]);

  const [variants, setVariants] = useState([{
    name:"",
    price: 0
  }]);

  const [policyLists, setPolicyLists] = useState([
    {
      name: "",
      content:""
    }
  ]);

  // console.log("cateee", categoryName);
  const [existingIMageUrls, setExistingIMageUrls] = useState([]);
  const [ItemFormData, setItemFormData] = useState({
    name: "",
    status: "active",
    type: "Adhoc",
    description: "",
    unit_price: "",
    mrp: "",
    brand: "",
    rating: 5,
    sale: 'No',
    sequence_number: 1,
    product_images: [],
    variants: [],
    dynamicFields:[],
    adhoc_selection_type:"Checkbox"
  });

  const stat = ["active", "inactive"];
  const Type = ["Product", "Service", "Adhoc"];

  const rating = [1,2,3,4,5];

  useEffect(()=>{
      getAllCategories().then((res) => {
        setCategoryData(res.data.data);
      })
      .catch((err) => {
        console.log(err)
      });
  },[])
  let categoryListItem = [];
  categoryData && categoryData.length>0 && categoryData.map((item, i)=>{
    categoryListItem.push(item)
  })
  useEffect(()=>{
      getAllCompanies().then((res) => {
        setCompanyData(res.data.data);
      })
      .catch((err) => {
        console.log(err)
      });
  },[])
  let companyListItem = [];
  companyData && companyData.length>0 && companyData.map((item, i)=>{
    companyListItem.push(item)
  })
  // console.log("companyData", companyListItem);
  useEffect(() => {
    if (props.type === "EDIT" && props.itemId) {
      // console.log("edit", props.itemId);
      setPageLoading(true);
      getItemById(props.itemId).then((res) => {
        setItemFormData((prev) => ({
          ...res.data.data.Items,
          product_images: [],
          sale: res.data.data.Items.sale ? "Yes" : "No"
        }));
        
        setExistingIMageUrls(res.data.data?.Items.images);
        setVariants(res.data.data?.Items.variation);
        
        // setDynamicFields({...res.data.data?.Item.dynamic_fields});
        setCategoryName(res.data.data?.Items.category);
        setCompanyName(res.data.data?.Items.company);
        setServiceLists(res.data.data?.Items.serviceList);
        setPolicyLists(res.data.data?.Items.terms_and_condition);
        console.log("exists:", res.data.data?.Items.images);
        setPageLoading(false);
      });
    }
    else{
      setItemFormData({
        name: "",
        status: "active",
        type: "Adhoc",
        description: "",
        unit_price: "",
        rating: 5,
        mrp: "",
        brand: "",
        sale: 'No',
        images:[],
        product_images: [],
        variants: [],
        sequence_number: 1,
        adhoc_selection_type: "Checkbox"
      });
    }
    return () => {
      setItemFormData({});
      setExistingIMageUrls([]);
      setServiceLists([]);
      setDynamicFields([{
        field_name:"",
        field_type: "",
        field_option:[],
        field_default: ""
      }]);
      setCategoryName('');
      setCompanyName('');
      setVariants([{
        name: "",
        price: 0
      }])
      setPolicyLists([{
        name: "",
        content:""
      }])
    };
  }, [props.type, props.itemId, props.open]);
  let callmethod;

  const [loading, setLoading] = useState(false);
  const onSubmit = () => {
    // console.log("form dataaa", variants);
    let copy = variants;
    let lastIndex = copy.length - 1;
    if(variants[lastIndex]?.name == ""){
      copy.splice(lastIndex, 1);
      setVariants(copy);
    }

    if(props.type === "EDIT" && ItemFormData?.product_images && ItemFormData?.product_images.length === 0 && existingIMageUrls.length === 0){
      props.setAlert("Select atleast one image.")
      return
    }
    
    if(props.type === "ADD" && ItemFormData?.product_images.length == 0){
      props.setAlert("Select atleast one image.")
      return
    }
    if(parseInt(ItemFormData.unit_price) > parseInt(ItemFormData.mrp)){
      console.log("ItemFormData.mrp", ItemFormData.mrp)
      console.log("ItemFormData.unit_price", ItemFormData.unit_price)
      props.setAlert("MRP must be greater than unit price.")
      return
    }
  
    let productData = new FormData();
    productData.append('name', ItemFormData.name);
    productData.append('status', ItemFormData.status)
    productData.append('type', ItemFormData.type)
    productData.append('description', ItemFormData.description)
    productData.append('unit_price', ItemFormData.unit_price)
    productData.append('mrp', ItemFormData.mrp)
    productData.append('brand', ItemFormData.brand)
    productData.append('sequence_number', ItemFormData.sequence_number)
    productData.append('category', JSON.stringify(categoryName))
    productData.append('company', JSON.stringify(companyName))
    productData.append('serviceList', JSON.stringify(serviceLists))
    productData.append('adhoc_selection_type', ItemFormData.adhoc_selection_type)
    // productData.append('sale', ItemFormData.sale)
    if(ItemFormData.sale === "Yes"){
      productData.append('sale', 1)
    }else if(ItemFormData.sale === "No"){
      productData.append('sale', 0)
    }
    productData.append('rating', ItemFormData.rating)
    // console.log("raaa", ItemFormData.category);
    let newVarinatsList = variants;
    let variationData = [];
    if(newVarinatsList.length> 0){
      for(let i =0;i<newVarinatsList.length; i++){
        variationData.push(newVarinatsList[i]);
      }
    }
    let policyDataList = [];
    if(policyLists.length> 0){
      for(let i =0;i<policyLists.length; i++){
        policyDataList.push(policyLists[i]);
      }
    }
    let dynamicDataList = [];
    if(dynamicFields.length> 0){
      for(let i =0;i<dynamicFields.length; i++){
        dynamicDataList.push(dynamicFields[i]);
      }
    }

    if(existingIMageUrls && existingIMageUrls.length > 0){
      productData.append('existing_images', JSON.stringify(existingIMageUrls));
    }else{
      productData.append('existing_images', JSON.stringify([]));
    }
    if(variationData[0]?.name === ""){
      variationData = [];
    }
    productData.append('variation', JSON.stringify(variationData));
    if(dynamicDataList[0]?.field_name === ""){
      dynamicDataList = [];
    }
    productData.append('dynamic_fields', JSON.stringify(dynamicDataList));
    if(policyDataList[0]?.name === ""){
      policyDataList = [];
    }
    productData.append('terms_and_condition', JSON.stringify(policyDataList));
    
    // console.log("vaaasd", variationData);
    let newImages = ItemFormData?.product_images;

    let totalSize = 0;
    if(newImages && newImages.length > 0){
      for(let i=0; i < newImages.length; i++){
        totalSize = totalSize + newImages[i].size;
      }
    }

    // console.log("image", totalSize);

    if(totalSize > 5 * 1024 * 1024){
      props.setAlert("Total file size greater than 5MB")
      return;
    }

    if(newImages && newImages.length > 0){
      for(let i=0; i < newImages.length; i++){
        productData.append('images['+i+']', newImages[i]);
      }
    }
    // console.log("ItemFormData:  ===", ItemFormData);
    setLoading(true);
    // console.log(props.type)
    if (props.type === "EDIT") {
      callmethod = updateAdhoc(props.itemId, productData);
    } else {
      // console.log("productData", productData);
      callmethod = addAdhoc(productData);
      
    }

    callmethod
      .then((res) => {
        if (res.data.status) {
          props.onDone();
          props.setAlert("Successfully Done!");
        } else {
          props.setAlert("Something went wrong, Try again! ssssss");
        }
        setLoading(false);
      })
      .catch((err) => {
        setLoading(false);
        props.setAlert("Something went wrong !Try Again");
        console.log(err);
      });

    //console.log(ItemFormData);
  };
  let btnType = props.type === "EDIT" ? "Edit Adhoc" : "Add Adhoc";
  const handleImages = (e) => {
    _.forEach(e.target.files, file => {
      // setProduct_images((prev) => ({...prev, file}));
      if(props.type === "ADD"){
        setItemFormData((prev) => (
          {
            ...prev,
            product_images: [...prev.product_images, file]
          }
          ))
        }
      else{
        setItemFormData((prev) => (
          {
            ...prev,
            product_images: [file, ...prev.product_images]
          }
          ))
      }
    } )
  }

  const handleRemoveImage = (e) => {
    let array = [...ItemFormData.product_images]; //copy of prodcut images array
    let index = e.target.nextElementSibling.getAttribute('data-index')
    if (index !== -1) {
      array.splice(index, 1);
      setItemFormData((prev) => ({
        ...prev,
        product_images: array
      }
      ));
    }
  }
  const handleRemoveExistingImage = (e) => {
    let array = [...existingIMageUrls]; //copy of prodcut images array
    let index = e.target.nextElementSibling.getAttribute('data-index')
    if (index !== -1) {
      array.splice(index, 1);
      setExistingIMageUrls(array);
    }
  }

  const handleAddVariant = () => {
    let lastINdex = variants.length - 1;
    if(variants[lastINdex]?.name == ""){
      props.setAlert("Please fill the first variant field");
      return;
    }
    else if(variants[0]?.name === ""){
      props.setAlert("Please fill the first variant field");
      return;
    }else if(variants.length === 0){
      addVariant();
    }else{
      addVariant();
    }
  }
  const addVariant =() => {
    const newVarinat = {
      name: "",
      price: ""
    }
    setVariants((prev) => ([
      ...prev, newVarinat
    ]));
  }
  const handleDeleteProduct = (index) => {
    let newList = [...variants];
    newList.splice(index, 1);
    setVariants(newList);
  } 
  const handleChangeProductVariant = (index, value, field) => {
      let newList = [...variants];
      if(field === 'name' || field === 'price'){
        newList[index][field] = value;
        setVariants(newList);
      }
  }

  const handleAddAdhocItem = () => {
    let lastINdex = dynamicFields.length - 1;
    if(dynamicFields[lastINdex]?.field_name == ""){
      props.setAlert("Please fill the above field");
      return;
    }
    else if(dynamicFields[0]?.field_name === ""){
      props.setAlert("Please fill the above field");
      return;
    }else if(dynamicFields.length === 0){
      addAdhocItem();
    }else{
      addAdhocItem();
    }
  }
  const addAdhocItem =() => {
    const newAdhocItem = {
      field_name: "",
      field_type: "",
      field_option:[],
      field_default:""
    }
    setDynamicFields((prev) => ([
      ...prev, newAdhocItem
    ]));
  }
  const handleDeleteAdhocItem = (index) => {
    let newList = [...dynamicFields];
    newList.splice(index, 1);
    setDynamicFields(newList);
  } 
  const handleChangeAdhocItem = (index, value, field) => {
      let newList = [...dynamicFields];
      if(field === 'field_name' || field === 'field_type' || field === 'field_option' || field === 'field_default'){
        newList[index][field] = value;
        setDynamicFields(newList);
      }
  }

  const handleAddPolicy = () => {
    let lastINdex = policyLists.length - 1;
    if(policyLists[lastINdex]?.name == ""){
      props.setAlert("Please fill the policy field");
      return;
    }
    else if(policyLists[0]?.name === ""){
      props.setAlert("Please fill the policy field");
      return;
    }else if(policyLists.length === 0){
      addPolicy();
    }else{
      addPolicy();
    }
  }
  const addPolicy =() => {
    const newPolicy = {
      name:"",
      content: ""
    }
    setPolicyLists((prev) => ([
      ...prev, newPolicy
    ]));
  }
  const handleDeletePolicy = (index) => {
    let newList = [...policyLists];
    newList.splice(index, 1);
    setPolicyLists(newList);
  } 
  const handleChangePolicy = (index, value, field) => {
      let newList = [...policyLists];
      if(field === 'name' || field === 'content'){
        newList[index][field] = value;
        setPolicyLists(newList);
      }
  }


  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      scroll={"paper"}
      maxWidth={"md"}
      fullWidth={true}
    >
      <div className={styles.container}>
        <div className={styles.containerContent}>
          <Formik
            //validateOnMount={true}
            initialValues={ItemFormData}
            // validationSchema={SubmitSchema}
            onSubmit={(values, { setSubmitting }) => {
              onSubmit();
              setSubmitting(false);
              // console.log(props.errors);
            }}
          >
            {({
              errors,
              isSubmitting,
              touched,
              handleChange,
              handleSubmit,
            }) => (
              <Form onSubmit={handleSubmit}>
                <div className={styles.header}>
                  <h2>{btnType}</h2>
                  <IconButton onClick={props.onClose}>
                    <CloseRoundedIcon />
                  </IconButton>
                </div>
                <h2>Adhoc Details</h2>
                {
                  pageLoading ? 
                  <div className={styles.loader}>
                    <CircularProgress />
                  </div>
                  :
                  <>
                  <div className={styles.content}>
                  <div className={styles.row}>
                    <TextField
                      //error={errors.name && touched.name}
                      name="name"
                      label="Name"
                      autoFocus
                      required
                      value={ItemFormData.name}
                      id="name"
                      variant="outlined"
                      className={styles.textField}
                      type="text"
                      onChange={(e) => {
                        handleChange(e);
                        setItemFormData({
                          ...ItemFormData,
                          name: e.target.value,
                        });
                      }}
                      // helperText={
                      //   errors.name && touched.name ? errors.name : null
                      // }
                    />
                    <SelectComp
                      name="Status"
                      id="Status"
                      options={stat}
                      label="Status"
                      value={ItemFormData.status}
                      className={styles.textField}
                      onChange={(e) => {
                        handleChange(e);
                        setItemFormData({
                          ...ItemFormData,
                          status: e.target.value,
                        });
                      }}
                    />
                  </div>
                  <div className={styles.row}>
                    <TextField
                      label="Type"
                      name="Type"
                      id="Type"
                      disabled={true}
                      options={Type}
                      value={ItemFormData.type}
                      className={styles.textField}
                      variant='outlined'

                      // onChange={(e) => {
                      //   handleChange(e);
                      //   setItemFormData({
                      //     ...ItemFormData,
                      //     type: e.target.value,
                      //   });
                      // }}
                    />
                      <TextField
                          name="brand"
                          label="Brand"
                          value={ItemFormData.brand}
                          className={styles.textField}
                          variant='outlined'
                          onChange={(e) => {
                            handleChange(e)
                            setItemFormData({
                              ...ItemFormData,
                              brand: e.target.value
                            })
                          }}
                      />
                  </div>
                  <div className={styles.row}>
                    <TextField
                      name="unit_price"
                      required
                      label="Unit Price"
                      autoFocus
                      value={ItemFormData.unit_price}
                      id="unit_price"
                      variant="outlined"
                      className={
                        errors.unit_price
                          ? styles.textFieldError
                          : styles.textField
                      }
                      type="number"
                      onChange={(e) => {
                        handleChange(e);
                        setItemFormData({
                          ...ItemFormData,
                          unit_price: e.target.value,
                        });
                      }}
                    />
                    <TextField
                      name="mrp"
                      label="MRP"
                      autoFocus
                      type='number'
                      value={ItemFormData.mrp}
                      id="mrp"
                      variant="outlined"
                      className={
                        errors.mrp
                          ? styles.textFieldError
                          : styles.textField
                      }
                      onChange={(e) => {
                        handleChange(e);
                        setItemFormData({
                          ...ItemFormData,
                          mrp: e.target.value,
                        });
                      }}
                    />
                    
                  </div>
                  <div className={styles.row}>
                    <SelectComp
                    name="rating"
                    label="Rating"
                    options={rating}
                    className={styles.textField}
                    value={ItemFormData.rating}
                    onChange={(e) => {
                      handleChange(e);
                      setItemFormData({
                        ...ItemFormData,
                        rating: e.target.value
                      })
                    }} />

                    <SelectComp
                      name="sale"
                      label="Sale"
                      options={['Yes', 'No']}
                      className={styles.textField}
                      value={ItemFormData.sale}
                      onChange={(e) => {
                        handleChange(e);
                        setItemFormData({
                          ...ItemFormData,
                          sale: e.target.value,
                        })
                    }} />
                  </div>
                  <div className={styles.row}>
                    <TextField
                      type="number"
                      name="sequence"
                      label="Sequence Number"
                      id="sequence_num"
                      value={ItemFormData.sequence_number}
                      InputProps={{ inputProps: { min: 1, max: 100 } }}
                      variant="outlined"
                      className={
                          errors.sequence
                            ? styles.textFieldError
                            : styles.textField
                        }
                      onChange={(e) => {
                          handleChange(e);
                          setItemFormData({
                            ...ItemFormData,
                            sequence_number: e.target.value,
                          })
                      }}
                    />
                    <SelectComp
                       label='Adhoc Selection Type'
                       lableId='label-enabled'
                       className={styles.textField}
                       value={ItemFormData.adhoc_selection_type}
                       options={["Checkbox", "Dropdown"]}
                       onChange={(e) => {
                         handleChange(e);
                         setItemFormData({ ...ItemFormData, adhoc_selection_type: e.target.value });
                       }}
                    />
                  </div>
                  
                  <div className={styles.row}>
                    <Autocomplete
                      value={categoryName}
                      onChange={(event, newValue) => {
                        setCategoryName(newValue);
                      }}
                      options={categoryListItem}
                      getOptionLabel={(option) => option.name || ""}
                      // getOptionSelected={(option, value) => option.name === value.name }
                      isOptionEqualToValue={(option, value) => option.name === value.name}
                      className={styles.textField}
                      renderInput={(params) => <TextField {...params} label="Category Name" variant="outlined" />}
                      
                    />
                    <Autocomplete
                      value={companyName}
                      onChange={(event, newValue) => {
                        setCompanyName(newValue);
                      }}
                      options={companyListItem}
                      getOptionLabel={(option) => option.name || ""}
                      // getOptionSelected={(option, value) => option.name === value.name }
                      isOptionEqualToValue={(option, value) => option.name === value.name}
                      className={styles.textField}
                      renderInput={(params) => <TextField {...params} label="Company Name" variant="outlined" />}
                    />
                  </div>
                  {/* <div className={styles.row}>
                      <SelectSearch
                        label='Category Name'
                        value={categoryName}
                        keyCode='name'
                        variant='outlined'
                        options={categoryData}
                        required={true}
                        className={styles.textField}
                        onKeyUp={e => {
                            setSearchCategoryValue(e.target.value)
                        }}
                        onChange={value => {
                          console.log("SELECTED VALUE")
                          console.log("companyV",value)
                          setItemFormData({
                            ...ItemFormData,
                            category: value,
                          })
                          setCompanyName(value.name)
                      }}
                      />
                      <SelectSearch
                          label='Company Name'
                          value={companyName}
                          keyCode='name'
                          variant='outlined'
                          options={companyData}
                          required={true}
                          className={styles.textField}
                          onKeyUp={e => {
                              setSearchValue(e.target.value)
                          }}
                          onChange={value => {
                              console.log("SELECTED VALUE")
                              console.log("companyV",value)
                              setItemFormData({
                                ...ItemFormData,
                                category: value,
                              })
                              setCompanyName(value.name)
                          }}
                      />
                  </div> */}
                  <Divider />
                  <br/>
                  <div style={{ height:'300px' }}>
                    <h2>Description</h2>
                    <ReactQuill 
                      theme="snow" 
                      style={{ height: '200px' }} 
                      value={ItemFormData.description} 
                      name='desc' 
                      id="desc"
                      onChange={(html) => {
                          handleChange(html);
                          setItemFormData({
                            ...ItemFormData,
                            description: html,
                          });
                        }}  
                    />
                  </div>
                  <Divider />
                  <br />
                  <div style={{ "marginBottom": '20px' }}>
                      <h2 style={{ "marginBottom": '20px' }}>Adhoc serviceList</h2>
                      <Autocomplete
                        multiple
                        options={serviceListItem}
                        value={serviceLists}
                        onChange={(event, newValue) => {
                          // console.log("service..", newValue);
                          setServiceLists(newValue);
                        }}
                        disableCloseOnSelect
                        variant="outlined"
                        getOptionLabel={(option) => option.name || ""}
                        renderOption={(option, { selected }) => (
                          <React.Fragment>
                            <Checkbox
                              icon={icon}
                              checkedIcon={checkedIcon}
                              style={{ marginRight: 8 }}
                              checked={selected}
                            />
                            {option.name}
                          </React.Fragment>
                        )}
                        style={{ width: 500 }}
                        renderInput={(params) => (
                          <TextField {...params} variant="outlined" label="Service List"  />
                        )}
                      />
                  </div>
                  <Divider />
                  <br />
                  <div className={styles.row}>
                    <div>
                      <h2>Adhoc variations</h2>
                      {variants && variants.length > 0 && variants.map((item, index) =>  (
                        <div>
                          <AdhocVariants
                            index={index}
                            itemlist={variants}
                            value={item}
                            handleDelete={() => handleDeleteProduct(index)}
                            onChange={(value,key) => handleChangeProductVariant(index, value, key)}
                          />
                        </div>
                      ))}
                      <IconButton>
                        <AddCircle onClick={handleAddVariant} />
                      </IconButton>
                    </div>
                  </div>
                  <Divider/>
                    <div style={{ "marginBottom": '10px', "marginTop": '20px' }}>
                      <h2>Adhoc Terms and Conditions </h2>
                      {policyLists && policyLists.length > 0 && policyLists.map((item, index) =>  (
                        <div >
                          <AdhocPolicy
                            index={index}
                            itemlist={policyLists}
                            value={item}
                            style={{ "width": '100%' }}
                            handleDelete={() => handleDeletePolicy(index)}
                            onChange={(value,key) => handleChangePolicy(index, value, key)}
                          />
                        </div>
                      ))}
                      <IconButton>
                        <AddCircle onClick={handleAddPolicy} />
                      </IconButton>
                    </div>
                  <Divider/>
                  <br />
                  <div className={styles.row}>
                    <div>
                      <h2>Adhoc Dynamic Fields</h2>
                      {dynamicFields && dynamicFields.length > 0 && dynamicFields.map((item, index) =>  (
                        <div>
                          <AdhocItem
                            index={index}
                            itemlist={dynamicFields}
                            value={item}
                            handleDelete={() => handleDeleteAdhocItem(index)}
                            onChange={(value,key) => handleChangeAdhocItem(index, value, key)}
                          />
                        </div>
                      ))}
                      <IconButton>
                        <AddCircle onClick={handleAddAdhocItem} />
                      </IconButton>
                    </div>
                  </div>
                  <Divider/>

                  <div className={styles.row} style={{ "marginTop": '10px' }}>
                    <div>
                      <InputLabel>Upload Image <span style={{ 'fontSize': '14px' }}>(Max 5MB)</span> </InputLabel>
                      <InputLabel style={{ 'fontSize': '15px' }}>File Supported <span style={{ 'fontSize': '14px' }}>jpg/png</span></InputLabel>
                      <input
                        id="product_images"
                        value=""
                        type="file"
                        className={styles.textField}
                        multiple
                        onChange={handleImages}
                        autoFocus
                        accept="image/png, image/jpeg"
                        /> 
                    </div>
                  </div>
                </div>
                  <br />
                <Divider />
                {ItemFormData?.product_images?.length > 0 && 
                  <p className={styles.subHeading}>Images({ItemFormData.product_images?.length})</p>
                }
                <div className={styles.uploadedImages}>
                {ItemFormData.product_images?.length > 0 && ItemFormData.product_images.map((product_image, index) => (
                  <div>
                    <HighlightOffIcon onClick={handleRemoveImage} style={{cursor: 'pointer',zIndex: '10', position:'absolute', top: -10, right: -10, color: 'red' }} className={styles.removeButton} fontSize="large" />
                    <img key={index} data-index={index} className={styles.uploadedImage} src={URL.createObjectURL(product_image)} alt="Product Image" />
                  </div>
                ))}
                </div>
                {ItemFormData?.product_images?.length > 0 && 
                  <Divider />
                }
                <div className={styles.uploadedImages}>
                
                </div>
                {
                    existingIMageUrls && existingIMageUrls.length > 0 ?
                    <p className={styles.subHeading}>Existing images({existingIMageUrls.length})</p> : ""
                  }
                <div className={styles.uploadedImages}>

                  {existingIMageUrls && existingIMageUrls.length > 0 ? 
                  existingIMageUrls.map((img, index) =>(
                    <div>
                      <HighlightOffIcon onClick={handleRemoveExistingImage} style={{cursor: 'pointer',zIndex: '10', position:'absolute', top: -10, right: -10, color: 'red' }} className={styles.removeButton} fontSize="large" />
                      <img key={index} data-index={index} className={styles.uploadedImage} src={CarBrandBaseUrl+img.imgUrl.substring(1)} alt="Product Image" />
                    </div>
                  ))
                  :""
                  }
                </div>
                <Divider />
                <br />
                <div className={styles.footer}>
                  <Button
                    color="secondary"
                    variant="contained"
                    type="submit"
                    disabled={loading}
                  >
                    {btnType}
                    {loading && (
                      <CircularProgress 
                      color="inherit"
                        size={24}
                        style={{ 
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          marginTop: '-12px',
                          marginLeft: '-12px',
                        }}
                      />
                    )}
                  </Button>
                </div>
                  </>
                }
                
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </Dialog>
  )
}

const serviceListItem = [
  { name: "24×7 Roadside Assistance", price: "99"},
  {name: "Car Polishing Assistance", price: "199"},    
  {name: "Tyre Pollishing Assistance", price: "202"},
  {name: "Seats Pollishing Assistance", price: "299"},
  {name: "Tele Assistane for Minor Repairs", price: "899"}   ,    
  {name: "City Route & Spare Parts at Discounted Price", price: "199"},
  {name: "Arrangement of Flatbed Trucks & Winching Services", price: "299"}
];

export default ConfAdhoc