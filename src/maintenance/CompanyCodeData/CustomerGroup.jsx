import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const CustomerGroup = () => {
  const config = {
    tableName: 'CustomerGroup',
    title: 'Customer Group',
    singularTitle: '',
    codePrefix: 'CG',
    codeField: 'CustomerGroupCode',
    nameField: 'CustomerGroup',
    placeholder: 'e.g., Megasoft'
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default CustomerGroup;