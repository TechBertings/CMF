import { useState, useEffect } from "react";
import { supabase } from '../lib/supabaseClient';
import { Download, FileText, FileSpreadsheet } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

export default function Reports() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [cmfNumbers, setCmfNumbers] = useState("");
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState([]);
  const [exportType, setExportType] = useState("general");

  useEffect(() => {
    fetchCompanies();
  }, [dateFrom, dateTo]);

  const fetchCompanies = async () => {
    if (!dateFrom || !dateTo) {
      setCompanies([]);
      setSelectedCompany("");
      return;
    }

    try {
      const { data, error } = await supabase
        .from("Details")
        .select("sbCompanyName")
        .not("sbCompanyName", "is", null)
        .gte("DateCreated", `${dateFrom}`)
        .lte("DateCreated", `${dateTo}T23:59:59.999`)
        .order("sbCompanyName");

      if (error) throw error;

      const uniqueCompanies = [...new Set(data.map(item => item.sbCompanyName))];
      setCompanies(uniqueCompanies);
    } catch (error) {
      console.error("Error fetching companies:", error);
      setCompanies([]);
    }
  };

  const fetchFilteredRecords = async () => {
    setLoading(true);
    try {
      if (!dateFrom || !dateTo) {
        alert("Please select a date range first");
        setLoading(false);
        return [];
      }

      const { data: allData, error } = await supabase
        .from("Details")
        .select("*")
        .order("DateCreated", { ascending: false });

      if (error) throw error;

      let filteredData = (allData || []).filter(record => {
        if (!record.DateCreated) return false;
        
        const recordDate = new Date(record.DateCreated);
        const recordDateOnly = new Date(recordDate.getFullYear(), recordDate.getMonth(), recordDate.getDate());
        const fromDate = new Date(dateFrom);
        const toDate = new Date(dateTo);
        
        return recordDateOnly >= fromDate && recordDateOnly <= toDate;
      });

      if (selectedCompany) {
        filteredData = filteredData.filter(record => record.sbCompanyName === selectedCompany);
      }

      if (cmfNumbers.trim()) {
        const numbers = cmfNumbers.split(",").map(n => n.trim()).filter(n => n);
        const numericNumbers = numbers.map(n => parseInt(n)).filter(n => !isNaN(n));
        filteredData = filteredData.filter(record => numericNumbers.includes(record.CMFCode));
      }

      setRecords(filteredData);
      return filteredData;
    } catch (error) {
      console.error("Error fetching records:", error);
      alert("Error fetching records: " + error.message);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const hasValue = (value) => value !== null && value !== undefined && value !== '' && value !== '-';
  const toString = (value) => hasValue(value) ? String(value) : null;

  // ==================== PDF EXPORTS ====================
  const exportGeneralDataPDF = async () => {
    const data = await fetchFilteredRecords();
    if (data.length === 0) {
      alert("No records found for the selected filters.");
      return;
    }

    const doc = new jsPDF("portrait", "mm", "a4");
    
    const addRow = (label1, value1, label2, value2, yPos) => {
      doc.setFontSize(9);
      doc.setFont(undefined, 'bold');
      doc.text(label1, 30, yPos);
      doc.setFont(undefined, 'normal');
      doc.text(value1 || '', 70, yPos);
      
      if (label2) {
        doc.setFont(undefined, 'bold');
        doc.text(label2, 125, yPos);
        doc.setFont(undefined, 'normal');
        doc.text(value2 || '', 165, yPos);
      }
      return yPos + 5;
    };
    
    data.forEach((record, index) => {
      if (index > 0) doc.addPage();
      
      let yPos = 15;
      
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text(`CMF General Data - ${toString(record.CMFCode) || 'N/A'}`, 105, yPos, { align: 'center' });
      yPos += 10;
      
      // Section A Header
      doc.setFillColor(59, 130, 246);
      doc.rect(27, yPos, 156, 7, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(11);
      doc.setFont(undefined, 'bold');
      doc.text('SECTION A', 105, yPos + 5, { align: 'center' });
      doc.setTextColor(0, 0, 0);
      yPos += 10;
      
      // General Info
      if (hasValue(record.Date) || hasValue(record.EffectivityDate)) {
        yPos = addRow('Date:', toString(record.Date), 'Effectivity Date:', 
          record.EffectivityDate ? new Date(record.EffectivityDate).toLocaleDateString() : '', yPos);
      }
      
      if (hasValue(record.NatureOfUpdate) || hasValue(record.AccountGroup)) {
        yPos = addRow('Nature of Update:', toString(record.NatureOfUpdate), 
          'Account Group:', toString(record.AccountGroup), yPos);
      }
      
      if (hasValue(record.EncodeOnWhatField)) {
        yPos = addRow('Encode on What Field:', toString(record.EncodeOnWhatField), '', '', yPos);
      }
      yPos += 3;
      
      // Sold/Bill To Section
      const soldBillFields = [
        ['Trade Name:', record.sbTradeName, 'Title:', record.sbTitle],
        ['Company Name:', record.sbCompanyName, 'Business Name:', record.sbBusinessName],
        ['Branch:', record.sbBranch, 'Business Style:', record.sbBusinessStyle],
        ['BIR Registered Name:', record.sbBIRRegisteredName, 'Address:', record.sbAddress],
        ['Building:', record.sbBldg, 'Room:', record.sbRoom],
        ['Floor:', record.sbFloor, 'Street 1:', record.sbStreet1],
        ['Street 2:', record.sbStreet2, 'Street 3:', record.sbStreet3],
        ['House No:', record.sbHouseNo, 'Postal Code:', record.sbPostalCode],
        ['Region:', record.sbRegion, 'Province:', record.sbCounty],
        ['City:', record.sbCity, 'District:', record.sbDistrict],
        ['Transport Zone:', record.sbTransportZone, 'Landmark:', record.sbLandmark],
        ['Buying Schedule:', record.sbBuyingSchedule, 'Delivery Schedule:', record.sbDeliverySchedule],
        ['Collection Schedule:', record.sbCollectionSchedule]
      ];
      
      if (soldBillFields.some(row => hasValue(row[1]) || (row[3] && hasValue(row[3])))) {
        doc.setFillColor(59, 130, 246);
        doc.rect(27, yPos, 156, 6, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        doc.text('SOLD/BILL TO', 105, yPos + 4, { align: 'center' });
        doc.setTextColor(0, 0, 0);
        yPos += 9;
        
        soldBillFields.forEach(row => {
          if (hasValue(row[1]) || (row[3] && hasValue(row[3]))) {
            yPos = addRow(row[0], toString(row[1]), row[2] || '', toString(row[3]) || '', yPos);
          }
        });
        yPos += 3;
      }
      
      if (yPos > 250) {
        doc.addPage();
        yPos = 15;
      }
      
      // Ship/Deliver To Section
      const shipDeliverFields = [
        ['Delivery Address:', record.sdDeliveryAddress, 'Title:', record.sdTitle],
        ['Customer Name:', record.sdCustomerName, 'Business Name:', record.sdBusinessName],
        ['Branch:', record.sdBranch, 'Business Style:', record.sdBusinessStyle],
        ['BIR Registered Name:', record.sdBIRRegisteredName, 'Address:', record.sdAddress],
        ['Building:', record.sdBldg, 'Room:', record.sdRoom],
        ['Floor:', record.sdFloor, 'Street 1:', record.sdStreet1],
        ['Street 2:', record.sdStreet2, 'Street 3:', record.sdStreet3],
        ['House No:', record.sdHouseNo, 'Postal Code:', record.sdPostalCode],
        ['Region:', record.sdRegion, 'Province:', record.sdCounty],
        ['City:', record.sdCity, 'District:', record.sdDistrict],
        ['Transport Zone:', record.sdTransportZone, 'Landmark:', record.sdLandmark],
        ['Buying Schedule:', record.sdBuyingSchedule, 'Delivery Schedule:', record.sdDeliverySchedule],
        ['Collection Schedule:', record.sdCollectionSchedule]
      ];
      
      if (shipDeliverFields.some(row => hasValue(row[1]) || (row[3] && hasValue(row[3])))) {
        doc.setFillColor(59, 130, 246);
        doc.rect(27, yPos, 156, 6, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        doc.text('SHIP/DELIVER TO', 105, yPos + 4, { align: 'center' });
        doc.setTextColor(0, 0, 0);
        yPos += 9;
        
        shipDeliverFields.forEach(row => {
          if (hasValue(row[1]) || (row[3] && hasValue(row[3]))) {
            yPos = addRow(row[0], toString(row[1]), row[2] || '', toString(row[3]) || '', yPos);
          }
        });
        yPos += 3;
      }
      
      if (yPos > 230) {
        doc.addPage();
        yPos = 15;
      }
      
      // Contact Information
      const contactFields = [
        ['Collection Procedure:', record.CollectionProcedure, 'Ventilation:', record.Ventilation],
        ['No. of Check-out Counter:', record.NoOfCheckOut, 'TIN Number:', record.TINNumber],
        ['VAT Status:', record.VATStatus, 'FAX Number:', record.FAXNumber],
        ['Telephone Number:', record.TelephoneNumber, 'Mobile Number:', record.MobileNumber],
        ['Estimated Purchases:', record.EstimatedPurchases, 'Price List:', record.PriceList],
        ['Countering Policy:', record.CounteringPolicy, 'Store Format:', record.StoreFormat]
      ];
      
      contactFields.forEach(row => {
        if (hasValue(row[1]) || hasValue(row[3])) {
          yPos = addRow(row[0], toString(row[1]), row[2], toString(row[3]), yPos);
        }
      });
      yPos += 3;
      
      // Contact Person 1
      if (hasValue(record.cust1ContactName) || hasValue(record.cust1Title) || 
          hasValue(record.cust1Telephone) || hasValue(record.cust1FAX)) {
        doc.setFillColor(59, 130, 246);
        doc.rect(27, yPos, 156, 6, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        doc.text('CONTACT PERSON 1', 105, yPos + 4, { align: 'center' });
        doc.setTextColor(0, 0, 0);
        yPos += 9;
        
        if (hasValue(record.cust1ContactName) || hasValue(record.cust1Title)) {
          yPos = addRow('Contact Name:', toString(record.cust1ContactName), 
            'Title / Position:', toString(record.cust1Title), yPos);
        }
        
        if (hasValue(record.cust1Telephone) || hasValue(record.cust1FAX)) {
          yPos = addRow('Telephone / Mobile:', toString(record.cust1Telephone), 
            'FAX Number:', toString(record.cust1FAX), yPos);
        }
        yPos += 3;
      }
      
      // Contact Person 2
      if (hasValue(record.cust2ContactName) || hasValue(record.cust2Title) || 
          hasValue(record.cust2Telephone) || hasValue(record.cust2FAX)) {
        doc.setFillColor(59, 130, 246);
        doc.rect(27, yPos, 156, 6, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        doc.text('CONTACT PERSON 2', 105, yPos + 4, { align: 'center' });
        doc.setTextColor(0, 0, 0);
        yPos += 9;
        
        if (hasValue(record.cust2ContactName) || hasValue(record.cust2Title)) {
          yPos = addRow('Contact Name:', toString(record.cust2ContactName), 
            'Title / Position:', toString(record.cust2Title), yPos);
        }
        
        if (hasValue(record.cust2Telephone) || hasValue(record.cust2FAX)) {
          yPos = addRow('Telephone / Mobile:', toString(record.cust2Telephone), 
            'FAX Number:', toString(record.cust2FAX), yPos);
        }
        yPos += 3;
      }
      
      if (yPos > 250) {
        doc.addPage();
        yPos = 15;
      }
      
      // Brand Flags
      if (record.isBenby || record.isGymboree || record.isBrandlines || 
          record.isBnB || record.isSolidFive) {
        doc.setFillColor(59, 130, 246);
        doc.rect(27, yPos, 156, 6, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        doc.text('BRAND FLAGS', 105, yPos + 4, { align: 'center' });
        doc.setTextColor(0, 0, 0);
        yPos += 9;
        
        doc.setFontSize(9);
        doc.setFont(undefined, 'normal');
        const brandFlags = [
          ['Benby', record.isBenby],
          ['Gymboree', record.isGymboree],
          ['Brandlines', record.isBrandlines],
          ['Box and Basics', record.isBnB],
          ['Solid 5', record.isSolidFive]
        ].filter(([_, checked]) => checked);
        
        let xPos = 30;
        brandFlags.forEach(([label], idx) => {
          if (idx > 0 && idx % 2 === 0) {
            yPos += 5;
            xPos = 30;
          }
          doc.text('☑', xPos, yPos);
          doc.text(label, xPos + 7, yPos);
          xPos += 85;
        });
        yPos += 8;
      }
      
      // Footer
      if (hasValue(record.CreatedBy) || hasValue(record.DateCreated)) {
        yPos = addRow('Created By:', toString(record.CreatedBy), 'Date Created:', 
          record.DateCreated ? new Date(record.DateCreated).toLocaleDateString() : '', yPos);
      }
    });

    doc.save(`CMF_GeneralData_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const exportCompanyCodePDF = async () => {
    const data = await fetchFilteredRecords();
    if (data.length === 0) {
      alert("No records found for the selected filters.");
      return;
    }

    const doc = new jsPDF("landscape");
    doc.setFontSize(16);
    doc.text("CMF Company Code Data Report", 14, 15);

    const tableData = data.map(record => [
      record.CMFCode || "",
      record.sbCompanyName || "",
      record.DeliveryPriority || "",
      record.ShippingCondition || "",
      record.SalesArea || "",
      record.SalesOffice || "",
      record.PaymentTerms || "",
      record.SalesGroup || "",
      record.CustomerChain || "",
      record.CustomerGroup || "",
      record.CustomerClass || "",
      record.SalesDistrict || "",
      record.Region || "",
      record.TermsOfPayment || "",
      record.GoodReceivingHours || "",
      record.SearchTerm || "",
      record.Authorization || "",
      record.CollectingAgent || "",
      record.AccountMemo || "",
      record.SpecialInstruction || "",
    ]);

    autoTable(doc, {
      head: [["CMF", "Company", "Delivery Priority", "Shipping Condition", "Sales Area", "Sales Office", "Payment Terms", "Sales Group",
              "Customer Chain", "Customer Group", "Customer Class", "Sales District", "Region", "Terms of Payment", "Good Receiving Hours",
              "Search Term", "Authorization", "Collecting Agent", "Account Memo", "Special Instruction"]],
      body: tableData,
      startY: 20,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [37, 99, 235] }
    });

    doc.save(`CMF_CompanyCode_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const exportSalesAreaPDF = async () => {
    const data = await fetchFilteredRecords();
    if (data.length === 0) {
      alert("No records found for the selected filters.");
      return;
    }

    const doc = new jsPDF("landscape");
    doc.setFontSize(16);
    doc.text("CMF Sales Area Data Report", 14, 15);

    const tableData = data.map(record => [
      record.CMFCode || "-",
      record.sbCompanyName || "-",
      record.SalesOrg || "-",
      record.DistributionChannel || "-",
      record.SalesDivision || "-",
      record.PartnerFunction || "-",
      record.Principal || "-",
      record.Salesman || "-",
      record.CG1 || "-",
      record.CG2 || "-",
      record.CG3 || "-",
      record.CG4 || "-",
      record.CG5 || "-",
      record.Incoterms || "-"
    ]);

    autoTable(doc, {
      head: [["CMF", "Company", "Sales Org", "Dist Channel", "Sales Division", "Partner Function", "Principal", "Salesman",
              "CG1", "CG2", "CG3", "CG4", "CG5", "Incoterms"]],
      body: tableData,
      startY: 20,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [37, 99, 235] }
    });

    doc.save(`CMF_SalesArea_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const exportCompletePDF = async () => {
    const data = await fetchFilteredRecords();
    if (data.length === 0) {
      alert("No records found for the selected filters.");
      return;
    }

    const doc = new jsPDF("landscape");
    doc.setFontSize(16);
    doc.text("Complete CMF Data Report", 14, 15);

    doc.setFontSize(12);
    doc.text("GENERAL DATA", 14, 25);
    
    const generalData = data.map(record => [
      record.CMFCode || "-",
      record.sbCompanyName || "-",
      record.AccountGroup || "-",
      record.CreatedBy || "-"
    ]);

    autoTable(doc, {
      head: [["CMF", "Company", "Account Group", "Created By"]],
      body: generalData,
      startY: 30,
      styles: { fontSize: 7 },
      headStyles: { fillColor: [37, 99, 235] }
    });

    doc.addPage();
    doc.setFontSize(12);
    doc.text("SALES AREA DATA", 14, 15);

    const salesData = data.map(record => [
      record.CMFCode || "-",
      record.SalesOrg || "-",
      record.DistributionChannel || "-",
      record.Principal || "-"
    ]);

    autoTable(doc, {
      head: [["CMF", "Sales Org", "Channel", "Principal"]],
      body: salesData,
      startY: 20,
      styles: { fontSize: 7 },
      headStyles: { fillColor: [37, 99, 235] }
    });

    doc.save(`CMF_Complete_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  // ==================== EXCEL EXPORTS ====================
  const exportGeneralDataExcel = async () => {
    const data = await fetchFilteredRecords();
    if (data.length === 0) {
      alert("No records found for the selected filters.");
      return;
    }

    const wb = XLSX.utils.book_new();

    data.forEach((record, index) => {
      const wsData = [
        ["SECTION A"],
        [],
        ["Date", record.Date || ""],
        ["Effectivity Date", record.EffectivityDate || ""],
        ["Nature of Update", record.NatureOfUpdate || ""],
        ["Account Group", record.AccountGroup || ""],
        ["Encode on What Field", record.EncodeOnWhatField || ""],
        [],
        ["SOLD/BILL TO"],
        ["Trade Name", record.sbTradeName || "", "Title", record.sbTitle || ""],
        ["Company Name", record.sbCompanyName || "", "Business Name", record.sbBusinessName || ""],
        ["Branch", record.sbBranch || "", "Business Style", record.sbBusinessStyle || ""],
        ["BIR Registered Name", record.sbBIRRegisteredName || "", "Address", record.sbAddress || ""],
        ["Building", record.sbBldg || "", "Room", record.sbRoom || ""],
        ["Floor", record.sbFloor || "", "Street 1", record.sbStreet1 || ""],
        ["Street 2", record.sbStreet2 || "", "Street 3", record.sbStreet3 || ""],
        ["House No", record.sbHouseNo || "", "Postal Code", record.sbPostalCode || ""],
        ["Region", record.sbRegion || "", "Province", record.sbCounty || ""],
        ["City", record.sbCity || "", "District", record.sbDistrict || ""],
        ["Transport Zone", record.sbTransportZone || "", "Landmark", record.sbLandmark || ""],
        ["Buying Schedule", record.sbBuyingSchedule || "", "Delivery Schedule", record.sbDeliverySchedule || ""],
        ["Collection Schedule", record.sbCollectionSchedule || ""],
        [],
        ["SHIP/DELIVER TO"],
        ["Delivery Address", record.sdDeliveryAddress || "", "Title", record.sdTitle || ""],
        ["Customer Name", record.sdCustomerName || "", "Business Name", record.sdBusinessName || ""],
        ["Branch", record.sdBranch || "", "Business Style", record.sdBusinessStyle || ""],
        ["BIR Registered Name", record.sdBIRRegisteredName || "", "Address", record.sdAddress || ""],
        ["Building", record.sdBldg || "", "Room", record.sdRoom || ""],
        ["Floor", record.sdFloor || "", "Street 1", record.sdStreet1 || ""],
        ["Street 2", record.sdStreet2 || "", "Street 3", record.sdStreet3 || ""],
        ["House No", record.sdHouseNo || "", "Postal Code", record.sdPostalCode || ""],
        ["Region", record.sdRegion || "", "Province", record.sdCounty || ""],
        ["City", record.sdCity || "", "District", record.sdDistrict || ""],
        ["Transport Zone", record.sdTransportZone || "", "Landmark", record.sdLandmark || ""],
        ["Buying Schedule", record.sdBuyingSchedule || "", "Delivery Schedule", record.sdDeliverySchedule || ""],
        ["Collection Schedule", record.sdCollectionSchedule || ""],
        [],
        ["Collection Procedure", record.CollectionProcedure || "", "Ventilation", record.Ventilation || ""],
        ["No. of Check-out Counter", record.NoOfCheckOut || "", "TIN Number", record.TINNumber || ""],
        ["VAT Status", record.VATStatus || "", "FAX Number", record.FAXNumber || ""],
        ["Telephone Number", record.TelephoneNumber || "", "Mobile Number", record.MobileNumber || ""],
        ["Estimated Purchases per Month (in Peso)", record.EstimatedPurchases || "", "Price List", record.PriceList || ""],
        ["Countering Policy", record.CounteringPolicy || "", "Store Format", record.StoreFormat || ""],
        [],
        ["CONTACT PERSON 1"],
        ["Contact Name", record.cust1ContactName || "", "Title / Position", record.cust1Title || ""],
        ["Telephone / Mobile Number", record.cust1Telephone || "", "FAX Number", record.cust1FAX || ""],
        [],
        ["CONTACT PERSON 2"],
        ["Contact Name", record.cust2ContactName || "", "Title / Position", record.cust2Title || ""],
        ["Telephone / Mobile Number", record.cust2Telephone || "", "FAX Number", record.cust2FAX || ""],
        [],
        ["BRAND FLAGS"],
        ["Benby", record.isBenby ? "✓" : "", "Gymboree", record.isGymboree ? "✓" : "", "Brandlines", record.isBrandlines ? "✓" : ""],
        ["Box and Basics", record.isBnB ? "✓" : "", "Solid 5", record.isSolidFive ? "✓" : ""],
        [],
        ["Created By", record.CreatedBy || ""],
        ["Date Created", record.DateCreated || ""]
      ];

      const ws = XLSX.utils.aoa_to_sheet(wsData);
      ws['!cols'] = [
        { wch: 30 },
        { wch: 30 },
        { wch: 30 },
        { wch: 30 }
      ];
      
      const sheetName = `CMF ${record.CMFCode || index + 1}`;
      XLSX.utils.book_append_sheet(wb, ws, sheetName);
    });

    XLSX.writeFile(wb, `CMF_GeneralData_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportCompanyCodeExcel = async () => {
    const data = await fetchFilteredRecords();
    if (data.length === 0) {
      alert("No records found for the selected filters.");
      return;
    }

    const excelData = data.map(record => ({
      "CMF Code": record.CMFCode || "",
      "Company Name": record.sbCompanyName || "",
      "Delivery Priority": record.DeliveryPriority || "",
      "Shipping Condition": record.ShippingCondition || "",
      "Sales Area": record.SalesArea || "",
      "Sales Office": record.SalesOffice || "",
      "Payment Terms": record.PaymentTerms || "",
      "Sales Group": record.SalesGroup || "",
      "Customer Chain": record.CustomerChain || "",
      "Customer Group": record.CustomerGroup || "",
      "Customer Class": record.CustomerClass || "",
      "Sales District": record.SalesDistrict || "",
      "Region": record.Region || "",
      "Terms of Payment": record.TermsOfPayment || "",
      "Good Receiving Hours": record.GoodReceivingHours || "",
      "Search Term": record.SearchTerm || "",
      "Authorization": record.Authorization || "",
      "Collecting Agent": record.CollectingAgent || "",
      "Account Memo": record.AccountMemo || "",
      "Special Instruction": record.SpecialInstruction || "",
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Company Code");
    XLSX.writeFile(wb, `CMF_CompanyCode_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportSalesAreaExcel = async () => {
    const data = await fetchFilteredRecords();
    if (data.length === 0) {
      alert("No records found for the selected filters.");
      return;
    }

    const excelData = data.map(record => ({
      "CMF Code": record.CMFCode || "",
      "Company Name": record.sbCompanyName || "",
      "Sales Organization": record.SalesOrg || "",
      "Distribution Channel": record.DistributionChannel || "",
      "Sales Division": record.SalesDivision || "",
      "Partner Function": record.PartnerFunction || "",
      "Principal": record.Principal || "",
      "Salesman": record.Salesman || "",
      "CG1": record.CG1 || "",
      "CG2": record.CG2 || "",
      "CG3": record.CG3 || "",
      "CG4": record.CG4 || "",
      "CG5": record.CG5 || "",
      "Incoterms": record.Incoterms || ""
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sales Area");
    XLSX.writeFile(wb, `CMF_SalesArea_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportCompleteExcel = async () => {
    const data = await fetchFilteredRecords();
    if (data.length === 0) {
      alert("No records found for the selected filters.");
      return;
    }

    const wb = XLSX.utils.book_new();

    // Sheet 1: General Data
    const generalData = data.map(record => ({
      "CMF Code": record.CMFCode || "",
      "Date": record.Date || "",
      "Effectivity Date": record.EffectivityDate || "",
      "Nature of Update": record.NatureOfUpdate || "",
      "Account Group": record.AccountGroup || "",
      "Company Name": record.sbCompanyName || "",
      "Business Name": record.sbBusinessName || "",
      "Region": record.sbRegion || "",
      "City": record.sbCity || "",
      "Created By": record.CreatedBy || "",
      "Date Created": record.DateCreated || ""
    }));
    const ws1 = XLSX.utils.json_to_sheet(generalData);
    XLSX.utils.book_append_sheet(wb, ws1, "General Data");

    // Sheet 2: Company Code
    const companyData = data.map(record => ({
      "CMF Code": record.CMFCode || "",
      "Company": record.sbCompanyName || "",
      "Payment Terms": record.PaymentTerms || "",
      "Terms of Payment": record.TermsOfPayment || "",
      "VAT Status": record.VATStatus || "",
      "Customer Class": record.CustomerClass || "",
      "Customer Group": record.CustomerGroup || ""
    }));
    const ws2 = XLSX.utils.json_to_sheet(companyData);
    XLSX.utils.book_append_sheet(wb, ws2, "Company Code");

    // Sheet 3: Sales Area
    const salesData = data.map(record => ({
      "CMF Code": record.CMFCode || "",
      "Sales Org": record.SalesOrg || "",
      "Distribution Channel": record.DistributionChannel || "",
      "Sales Division": record.SalesDivision || "",
      "Principal": record.Principal || "",
      "Salesman": record.Salesman || "",
      "CG1": record.CG1 || "",
      "CG2": record.CG2 || "",
      "CG3": record.CG3 || "",
      "CG3": record.CG3 || ""
    }));
    const ws3 = XLSX.utils.json_to_sheet(salesData);
    XLSX.utils.book_append_sheet(wb, ws3, "Sales Area");

    XLSX.writeFile(wb, `CMF_Complete_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // ==================== UNIFIED EXPORT HANDLERS ====================
  const handleExport = (format) => {
    if (format === 'pdf') {
      switch(exportType) {
        case 'general':
          exportGeneralDataPDF();
          break;
        case 'company':
          exportCompanyCodePDF();
          break;
        case 'sales':
          exportSalesAreaPDF();
          break;
        case 'complete':
          exportCompletePDF();
          break;
      }
    } else if (format === 'excel') {
      switch(exportType) {
        case 'general':
          exportGeneralDataExcel();
          break;
        case 'company':
          exportCompanyCodeExcel();
          break;
        case 'sales':
          exportSalesAreaExcel();
          break;
        case 'complete':
          exportCompleteExcel();
          break;
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-800">CMF Reports & Export</h1>
          <p className="text-gray-600 mt-1">Generate and export customer master file reports</p>
        </div>

        {/* Filters */}
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Filters</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Created From
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Created To
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company
              </label>
              <select
                value={selectedCompany}
                onChange={(e) => setSelectedCompany(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="">All Companies</option>
                {companies.map((company, index) => (
                  <option key={index} value={company}>{company}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                CMF Numbers (Separated by comma)
              </label>
              <p className="text-xs text-gray-500 mb-2">
                e.g. 1000,1001,1002,1003 (to extract all, please leave blank)
              </p>
              <textarea
                value={cmfNumbers}
                onChange={(e) => setCmfNumbers(e.target.value)}
                placeholder="1000,1001,1002..."
                rows="3"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Export Section */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Export Data</h2>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Data Type
            </label>
            <select
              value={exportType}
              onChange={(e) => setExportType(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="general">General Data</option>
              <option value="company">Company Code Data</option>
              <option value="sales">Sales Area Data</option>
              <option value="complete">Complete CMF Data</option>
            </select>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => handleExport('pdf')}
              disabled={loading}
              className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-5 h-5" />
              Export as PDF
            </button>
            
            <button
              onClick={() => handleExport('excel')}
              disabled={loading}
              className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FileSpreadsheet className="w-5 h-5" />
              Export as Excel
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mt-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-blue-700">
                <strong>Note:</strong> Apply filters before exporting. Records will be filtered based on date range, company, and CMF numbers specified above.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}